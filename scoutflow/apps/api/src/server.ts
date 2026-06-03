import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { playersRoutes } from './modules/players/players.routes.js';
import { reportsRoutes } from './modules/reports/reports.routes.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { teamsRoutes } from './modules/teams/teams.routes.js';
import { matchesRoutes } from './modules/matches/matches.routes.js';
import { logger } from './common/logger/logger.js';

const app = Fastify({
  logger: {
    transport: {
      target: 'pino-pretty',
      options: { colorize: true },
    },
  },
});

// ---- Plugins ----
await app.register(helmet);
await app.register(cors, {
  origin: process.env['NODE_ENV'] === 'production'
    ? ['https://app.scoutflow.app']
    : ['http://localhost:5173'],
  credentials: true,
});
await app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

// ---- Health check ----
app.get('/health', async () => ({ status: 'ok', version: '0.1.0', timestamp: new Date().toISOString() }));

// ---- Routes ----
await app.register(authRoutes, { prefix: '/api/v1/auth' });
await app.register(playersRoutes, { prefix: '/api/v1/players' });
await app.register(teamsRoutes, { prefix: '/api/v1/teams' });
await app.register(matchesRoutes, { prefix: '/api/v1/matches' });
await app.register(reportsRoutes, { prefix: '/api/v1/reports' });

// ---- Error handler ----
app.setErrorHandler((error, _request, reply) => {
  logger.error({ err: error }, 'Unhandled error');

  // Never expose raw errors to the client
  if (error.validation) {
    return reply.status(400).send({
      code: 'VALIDATION_ERROR',
      message: 'Datos de entrada inválidos',
      details: error.validation,
    });
  }

  return reply.status(error.statusCode ?? 500).send({
    code: 'INTERNAL_ERROR',
    message: 'Ha ocurrido un error interno. Por favor, inténtalo de nuevo.',
  });
});

// ---- Start ----
const port = Number(process.env['PORT'] ?? 3001);
const host = process.env['HOST'] ?? '0.0.0.0';

try {
  await app.listen({ port, host });
  logger.info(`🚀 ScoutFlow API running at http://${host}:${port}`);
} catch (err) {
  logger.error(err);
  process.exit(1);
}
