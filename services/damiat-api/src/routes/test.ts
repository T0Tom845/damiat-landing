import type { FastifyPluginAsync } from 'fastify';
import { config } from '../config.js';
import { prisma } from '../lib/prisma.js';

const BOOTSTRAP_KEY = 'bootstrap';

export const testRoutes: FastifyPluginAsync = async (app) => {
  app.get('/api/test', async (_request, reply) => {
    try {
      const meta = await prisma.appMeta.upsert({
        where: { key: BOOTSTRAP_KEY },
        create: {
          key: BOOTSTRAP_KEY,
          value: 'DAMIAT API + Prisma + PostgreSQL',
        },
        update: {},
      });

      const count = await prisma.appMeta.count();

      return {
        ok: true,
        message: 'Test endpoint — DB read/write works',
        service: config.serviceName,
        version: config.version,
        meta: {
          key: meta.key,
          value: meta.value,
          updatedAt: meta.updatedAt.toISOString(),
        },
        appMetaCount: count,
      };
    } catch (error) {
      app.log.error(error, 'Test endpoint failed');
      return reply.status(503).send({
        ok: false,
        message: 'Database is not available. Start Postgres and run prisma migrate.',
        service: config.serviceName,
        version: config.version,
        hint: 'docker compose up -d && npm run db:migrate',
      });
    }
  });
};
