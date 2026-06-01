import type { FastifyInstance } from 'fastify';

// Mock auth — replace with real JWT + MongoDB in production
export async function authRoutes(app: FastifyInstance): Promise<void> {

  app.post('/login', async (req, reply) => {
    const { email, password } = req.body as { email: string; password: string };

    // Demo credentials
    if (email === 'demo@scoutflow.app' && password === 'demo1234') {
      return reply.send({
        data: {
          token: 'mock-jwt-token-demo',
          user: {
            id: 'scout-demo',
            email: 'demo@scoutflow.app',
            name: 'Scout Demo',
            role: 'scout',
            tenantId: 'tenant-demo',
          },
        },
      });
    }

    return reply.status(401).send({ code: 'UNAUTHORIZED', message: 'Credenciales incorrectas' });
  });

  app.get('/me', async (_req, reply) => {
    return reply.send({
      data: {
        id: 'scout-demo',
        email: 'demo@scoutflow.app',
        name: 'Scout Demo',
        role: 'scout',
        tenantId: 'tenant-demo',
      },
    });
  });
}
