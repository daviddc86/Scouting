import type { FastifyInstance } from 'fastify';
import { v4 as uuidv4 } from 'uuid';
import {
  CreatePlayerSchema,
  UpdatePlayerSchema,
  UpdateObservationsSchema,
  AddMatchNoteSchema,
  VideoLinkInputSchema,
  UpdateVideoLinkSchema,
} from '@scoutflow/zod-schemas';
import {
  getAllPlayers,
  getPlayerById,
  createPlayer,
  updatePlayer,
  deletePlayer,
} from './players.mock.js';
import type { PlayerProfile, ScoutingObservations } from '@scoutflow/shared-types';
import { normalizeEntityRef, normalizeEntityRefs } from '../common/entity-ref.js';

// Demo tenant — replace with JWT middleware in production
const DEMO_TENANT = 'tenant-demo';
const DEMO_SCOUT = 'scout-demo';

export async function playersRoutes(app: FastifyInstance): Promise<void> {

  // GET /players — list all
  app.get('/', async (_req, reply) => {
    const players = getAllPlayers(DEMO_TENANT);
    return reply.send({ data: players, meta: { total: players.length } });
  });

  // GET /players/:id — single player
  app.get<{ Params: { id: string } }>('/:id', async (req, reply) => {
    const player = getPlayerById(req.params.id, DEMO_TENANT);
    if (!player) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Jugador no encontrado' });
    return reply.send({ data: player });
  });

  // POST /players — create new profile
  app.post('/', async (req, reply) => {
    const parsed = CreatePlayerSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const input = parsed.data;
    const defaultObservations: ScoutingObservations = {
      technicalNotes: '',
      tacticalNotes: '',
      physicalNotes: '',
      mentalNotes: '',
      freeNotes: '',
      strengths: [],
      weaknesses: [],
      ratings: {},
      matchesObserved: [],
      overallPotential: 5,
      recommendationLevel: 'monitor',
    };

    const newPlayer = createPlayer({
      tenantId: DEMO_TENANT,
      createdBy: DEMO_SCOUT,
      status: 'draft',
      alias: input.alias,
      knownName: input.knownName,
      currentClub: input.currentClub ? normalizeEntityRef(input.currentClub) : undefined,
      previousTeams: normalizeEntityRefs(input.previousTeams),
      currentCategory: input.currentCategory,
      positions: input.positions,
      dominantFoot: input.dominantFoot,
      tags: input.tags,
      observations: {
        ...defaultObservations,
        ...input.observations,
        ratings: { ...defaultObservations.ratings, ...input.observations?.ratings },
      },
      videoLinks: input.videoLinks.map(link => ({
        id: uuidv4(),
        title: link.title,
        url: link.url,
        addedAt: new Date().toISOString(),
      })),
      reports: [],
      relatedMatches: [],
    });

    return reply.status(201).send({ data: newPlayer });
  });

  // PATCH /players/:id — update profile fields
  app.patch<{ Params: { id: string } }>('/:id', async (req, reply) => {
    const player = getPlayerById(req.params.id, DEMO_TENANT);
    if (!player) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Jugador no encontrado' });

    const parsed = UpdatePlayerSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const body = parsed.data;
    const updated = updatePlayer(req.params.id, DEMO_TENANT, {
      ...body,
      currentClub: body.currentClub ? normalizeEntityRef(body.currentClub) : undefined,
      previousTeams: body.previousTeams ? normalizeEntityRefs(body.previousTeams) : undefined,
      relatedMatches: body.relatedMatches
        ? body.relatedMatches.map((m) => ({
            match: normalizeEntityRef(m.match),
            team: m.team ? normalizeEntityRef(m.team) : undefined,
            minutesPlayed: m.minutesPlayed,
            rating: m.rating,
            notes: m.notes,
          }))
        : undefined,
    });
    return reply.send({ data: updated });
  });

  // PATCH /players/:id/observations — update scouting notes
  app.patch<{ Params: { id: string } }>('/:id/observations', async (req, reply) => {
    const player = getPlayerById(req.params.id, DEMO_TENANT);
    if (!player) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Jugador no encontrado' });

    const parsed = UpdateObservationsSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const updatedObservations: ScoutingObservations = {
      ...player.observations,
      ...parsed.data,
      ratings: { ...player.observations.ratings, ...parsed.data.ratings },
    };

    const updated = updatePlayer(req.params.id, DEMO_TENANT, { observations: updatedObservations });
    return reply.send({ data: updated });
  });

  // POST /players/:id/matches — add match note
  app.post<{ Params: { id: string } }>('/:id/matches', async (req, reply) => {
    const player = getPlayerById(req.params.id, DEMO_TENANT);
    if (!player) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Jugador no encontrado' });

    const parsed = AddMatchNoteSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const matchNote = { ...parsed.data, id: uuidv4(), scoutId: DEMO_SCOUT };
    const updatedObservations: ScoutingObservations = {
      ...player.observations,
      matchesObserved: [...player.observations.matchesObserved, matchNote],
    };

    const updated = updatePlayer(req.params.id, DEMO_TENANT, { observations: updatedObservations });
    return reply.status(201).send({ data: updated });
  });

  // POST /players/:id/video-links — add video link
  app.post<{ Params: { id: string } }>('/:id/video-links', async (req, reply) => {
    const player = getPlayerById(req.params.id, DEMO_TENANT);
    if (!player) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Jugador no encontrado' });

    const parsed = VideoLinkInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const videoLink = {
      id: uuidv4(),
      title: parsed.data.title,
      url: parsed.data.url,
      addedAt: new Date().toISOString(),
    };

    const updated = updatePlayer(req.params.id, DEMO_TENANT, {
      videoLinks: [...player.videoLinks, videoLink],
    });
    return reply.status(201).send({ data: updated });
  });

  // PATCH /players/:id/video-links/:videoId — update video link
  app.patch<{ Params: { id: string; videoId: string } }>(
    '/:id/video-links/:videoId',
    async (req, reply) => {
      const player = getPlayerById(req.params.id, DEMO_TENANT);
      if (!player) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Jugador no encontrado' });

      const parsed = UpdateVideoLinkSchema.safeParse(req.body);
      if (!parsed.success) {
        return reply.status(400).send({
          code: 'VALIDATION_ERROR',
          message: 'Datos inválidos',
          details: parsed.error.flatten().fieldErrors,
        });
      }

      const index = player.videoLinks.findIndex(v => v.id === req.params.videoId);
      if (index === -1) {
        return reply.status(404).send({ code: 'NOT_FOUND', message: 'Enlace de vídeo no encontrado' });
      }

      const videoLinks = [...player.videoLinks];
      videoLinks[index] = { ...videoLinks[index]!, ...parsed.data };

      const updated = updatePlayer(req.params.id, DEMO_TENANT, { videoLinks });
      return reply.send({ data: updated });
    }
  );

  // DELETE /players/:id/video-links/:videoId
  app.delete<{ Params: { id: string; videoId: string } }>(
    '/:id/video-links/:videoId',
    async (req, reply) => {
      const player = getPlayerById(req.params.id, DEMO_TENANT);
      if (!player) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Jugador no encontrado' });

      const videoLinks = player.videoLinks.filter(v => v.id !== req.params.videoId);
      if (videoLinks.length === player.videoLinks.length) {
        return reply.status(404).send({ code: 'NOT_FOUND', message: 'Enlace de vídeo no encontrado' });
      }

      const updated = updatePlayer(req.params.id, DEMO_TENANT, { videoLinks });
      return reply.send({ data: updated });
    }
  );

  // PATCH /players/:id/status — promote profile status
  app.patch<{ Params: { id: string }; Body: { status: PlayerProfile['status'] } }>(
    '/:id/status',
    async (req, reply) => {
      const player = getPlayerById(req.params.id, DEMO_TENANT);
      if (!player) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Jugador no encontrado' });

      const validTransitions: Record<PlayerProfile['status'], PlayerProfile['status'][]> = {
        draft: ['basic_report'],
        basic_report: ['consent_pending'],
        consent_pending: ['authorized'],
        authorized: [],
      };

      const { status } = req.body as { status: PlayerProfile['status'] };
      if (!validTransitions[player.status]?.includes(status)) {
        return reply.status(400).send({
          code: 'INVALID_TRANSITION',
          message: `No se puede pasar de '${player.status}' a '${status}'`,
        });
      }

      const updated = updatePlayer(req.params.id, DEMO_TENANT, { status });
      return reply.send({ data: updated });
    }
  );

  // DELETE /players/:id
  app.delete<{ Params: { id: string } }>('/:id', async (req, reply) => {
    const deleted = deletePlayer(req.params.id, DEMO_TENANT);
    if (!deleted) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Jugador no encontrado' });
    return reply.status(204).send();
  });
}
