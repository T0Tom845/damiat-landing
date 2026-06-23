import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import Fastify from 'fastify';
import { ensurePartnersUploadDir, getPartnersUploadDir, PARTNER_LOGO_PUBLIC_PREFIX } from './lib/partner-logo.js';
import { registerBetterAuthHandler } from './plugins/better-auth.js';
import { adminCaseRoutes } from './routes/admin/cases.js';
import { adminEventRoutes } from './routes/admin/events.js';
import { adminPartnerRoutes } from './routes/admin/partners.js';
import { adminUserRoutes } from './routes/admin/users.js';
import { publicCaseRoutes } from './routes/cases.js';
import { publicEventRoutes } from './routes/events.js';
import { publicPartnerRoutes } from './routes/partners.js';
import { config, isProduction } from './config.js';
import { healthRoutes } from './routes/health.js';
import { testRoutes } from './routes/test.js';

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? 'info',
    },
  });

  await app.register(cors, {
    origin: config.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
  });

  await registerBetterAuthHandler(app);

  await ensurePartnersUploadDir();
  await app.register(fastifyStatic, {
    root: getPartnersUploadDir(),
    prefix: `${PARTNER_LOGO_PUBLIC_PREFIX}/`,
    decorateReply: false,
  });

  await app.register(healthRoutes);
  if (!isProduction) {
    await app.register(testRoutes);
  }
  await app.register(publicCaseRoutes);
  await app.register(adminCaseRoutes);
  await app.register(publicEventRoutes);
  await app.register(adminEventRoutes);
  await app.register(publicPartnerRoutes);
  await app.register(adminPartnerRoutes);
  await app.register(adminUserRoutes);

  return app;
}
