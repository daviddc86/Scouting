import type { FastifyInstance } from 'fastify';
import { CreateTeamSchema, UpdateTeamSchema } from '@scoutflow/zod-schemas';
import { createTeam, deleteTeam, getAllTeams, getTeamById, updateTeam } from './teams.mock.js';
import { normalizeEntityRefs } from '../common/entity-ref.js';

const DEMO_TENANT = 'tenant-demo';
const DEMO_SCOUT = 'scout-demo';

export async function teamsRoutes(app: FastifyInstance): Promise<void> {
  app.get('/', async (_req, reply) => {
    const teams = getAllTeams(DEMO_TENANT);
    return reply.send({ data: teams, meta: { total: teams.length } });
  });

  app.get<{ Params: { id: string } }>('/:id', async (req, reply) => {
    const team = getTeamById(req.params.id, DEMO_TENANT);
    if (!team) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Equipo no encontrado' });
    return reply.send({ data: team });
  });

  app.post('/', async (req, reply) => {
    const parsed = CreateTeamSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }
    const input = parsed.data;
    const created = createTeam({
      tenantId: DEMO_TENANT,
      createdBy: DEMO_SCOUT,
      name: input.name,
      city: input.city,
      field: input.field,
      category: input.category,
      coach: input.coach,
      usualFormation: input.usualFormation,
      mentality: input.mentality,
      styleOfPlay: input.styleOfPlay,
      notes: input.notes,
      squadDepth: input.squadDepth,
      averageAge: input.averageAge,
      standoutPlayers: normalizeEntityRefs(input.standoutPlayers),
      otherPlayers: normalizeEntityRefs(input.otherPlayers),
      relatedMatches: normalizeEntityRefs(input.relatedMatches),
      tags: input.tags,
    });
    return reply.status(201).send({ data: created });
  });

  app.patch<{ Params: { id: string } }>('/:id', async (req, reply) => {
    const team = getTeamById(req.params.id, DEMO_TENANT);
    if (!team) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Equipo no encontrado' });

    const parsed = UpdateTeamSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: 'Datos inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const body = parsed.data;
    const updated = updateTeam(req.params.id, DEMO_TENANT, {
      ...body,
      standoutPlayers: body.standoutPlayers ? normalizeEntityRefs(body.standoutPlayers) : undefined,
      otherPlayers: body.otherPlayers ? normalizeEntityRefs(body.otherPlayers) : undefined,
      relatedMatches: body.relatedMatches ? normalizeEntityRefs(body.relatedMatches) : undefined,
    });
    return reply.send({ data: updated });
  });

  app.delete<{ Params: { id: string } }>('/:id', async (req, reply) => {
    const deleted = deleteTeam(req.params.id, DEMO_TENANT);
    if (!deleted) return reply.status(404).send({ code: 'NOT_FOUND', message: 'Equipo no encontrado' });
    return reply.status(204).send();
  });
}
