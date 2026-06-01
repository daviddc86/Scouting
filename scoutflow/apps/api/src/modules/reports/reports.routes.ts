import type { FastifyInstance } from 'fastify';
import { ReportGenerationSchema } from '@scoutflow/zod-schemas';
import { getPlayerById } from '../players/players.mock.js';
import { generateBasicScoutingReport } from './reports.service.js';

const DEMO_TENANT = 'tenant-demo';

export async function reportsRoutes(app: FastifyInstance): Promise<void> {

  // POST /reports/generate — generate a report for a player
  app.post('/generate', async (req, reply) => {
    const parsed = ReportGenerationSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        code: 'VALIDATION_ERROR',
        message: 'Parámetros inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const { profileId, type, language } = parsed.data;

    const player = getPlayerById(profileId, DEMO_TENANT);
    if (!player) {
      return reply.status(404).send({ code: 'NOT_FOUND', message: 'Jugador no encontrado' });
    }

    // Only basic_scouting reports are available without full authorization
    if (type !== 'basic_scouting' && player.status !== 'authorized') {
      return reply.status(403).send({
        code: 'INSUFFICIENT_STATUS',
        message: 'Este tipo de informe requiere que el perfil esté autorizado por el club.',
      });
    }

    // Streaming response for the report content
    reply.raw.setHeader('Content-Type', 'text/event-stream');
    reply.raw.setHeader('Cache-Control', 'no-cache');
    reply.raw.setHeader('Connection', 'keep-alive');

    try {
      const result = await generateBasicScoutingReport(player, language);

      // Send as SSE
      reply.raw.write(`data: ${JSON.stringify({ type: 'report', data: result })}\n\n`);
      reply.raw.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    } catch (err) {
      reply.raw.write(`data: ${JSON.stringify({ type: 'error', message: 'Error generando el informe' })}\n\n`);
    } finally {
      reply.raw.end();
    }
  });

  // GET /reports/templates — list available templates
  app.get('/templates', async (_req, reply) => {
    return reply.send({
      data: [
        {
          id: 'basic-scouting-es',
          name: 'Informe Básico de Scouting',
          description: 'Informe estándar basado en observaciones futbolísticas del ojeador. No incluye datos personales.',
          requiredStatus: 'draft',
          languages: ['es', 'en', 'pt'],
        },
        {
          id: 'full-profile-es',
          name: 'Perfil Completo de Jugador',
          description: 'Informe completo incluyendo contexto personal y familiar. Requiere autorización.',
          requiredStatus: 'authorized',
          languages: ['es', 'en'],
        },
        {
          id: 'presentation-letter-es',
          name: 'Carta de Presentación a Club',
          description: 'Documento formal para presentar un jugador ante un club o academia.',
          requiredStatus: 'basic_report',
          languages: ['es', 'en', 'pt', 'fr'],
        },
      ],
    });
  });
}
