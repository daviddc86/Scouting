import type { FastifyInstance } from 'fastify';
import { CreateMatchSchema, UpdateMatchSchema } from '@scoutflow/zod-schemas';
import { createMatch, deleteMatch, getAllMatches, getMatchById, updateMatch } from './matches.mock.js';
import { normalizeEntityRef, normalizeEntityRefs } from '../common/entity-ref.js';

const DEMO_TENANT = 'tenant-demo';
const DEMO_SCOUT = 'scout-demo';

export async function matchesRoutes(app: FastifyInstance): Promise<void> {
  app.get('/', async (_req, reply) => {
    const matches = getAllMatches(DEMO_TENANT);
    return reply.send({ data: matches, meta: { total: matches.length } });
  });

  app.get<{ Params: { id: string } }>('/:id', async (req, reply) => {
    const match = getMatchById(req.params.id, DEMO_TENANT);
    if (!match) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Partido no encontrado' });
    return reply.send({ data: match });
  });

  app.post('/', async (req, reply) => {
    const parsed = CreateMatchSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }
    const input = parsed.data;
    const created = createMatch({
      tenantId: DEMO_TENANT,
      createdBy: DEMO_SCOUT,
      date: input.date,
      competition: input.competition,
      venueType: input.venueType,
      location: input.location,
      score: input.score,
      notes: input.notes,
      observations: input.observations,
      teams: normalizeEntityRefs(input.teams),
      standoutPlayers: normalizeEntityRefs(input.standoutPlayers),
      players: input.players.map((p) => ({
        player: normalizeEntityRef(p.player),
        team: p.team ? normalizeEntityRef(p.team) : undefined,
        minutesPlayed: p.minutesPlayed,
        rating: p.rating,
        notes: p.notes,
      })),
      tags: input.tags,
    });
    return reply.status(201).send({ data: created });
  });

  app.patch<{ Params: { id: string } }>('/:id', async (req, reply) => {
    const match = getMatchById(req.params.id, DEMO_TENANT);
    if (!match) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Partido no encontrado' });

    const parsed = UpdateMatchSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }
    const body = parsed.data;

    const updated = updateMatch(req.params.id, DEMO_TENANT, {
      ...body,
      teams: body.teams ? normalizeEntityRefs(body.teams) : undefined,
      standoutPlayers: body.standoutPlayers ? normalizeEntityRefs(body.standoutPlayers) : undefined,
      players: body.players
        ? body.players.map((p) => ({
            player: normalizeEntityRef(p.player),
            team: p.team ? normalizeEntityRef(p.team) : undefined,
            minutesPlayed: p.minutesPlayed,
            rating: p.rating,
            notes: p.notes,
          }))
        : undefined,
    });
    return reply.send({ data: updated });
  });

  app.delete<{ Params: { id: string } }>('/:id', async (req, reply) => {
    const deleted = deleteMatch(req.params.id, DEMO_TENANT);
    if (!deleted) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Partido no encontrado' });
    return reply.status(204).send();
  });
}
