import { buildApp } from './app.js';
import { config } from './config.js';
import { prisma } from './lib/prisma.js';

const app = await buildApp();

try {
  await app.listen({ port: config.port, host: config.host });
  app.log.info(`Listening on http://${config.host}:${config.port}`);
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

const shutdown = async (signal: string) => {
  app.log.info(`Received ${signal}, shutting down`);
  await app.close();
  await prisma.$disconnect();
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
