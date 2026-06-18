import type { FastifyPluginAsync } from 'fastify';
import { toEventItemDto } from '../lib/event-dto.js';
import { prisma } from '../lib/prisma.js';

export const publicEventRoutes: FastifyPluginAsync = async (app) => {
  app.get('/api/events', async () => {
    const records = await prisma.eventItem.findMany({
      where: { status: 'published' },
      orderBy: { updatedAt: 'desc' },
    });

    const items = records.map(toEventItemDto);
    items.sort((a, b) => a.date.localeCompare(b.date));

    return { items };
  });

  app.get<{ Params: { slug: string } }>('/api/events/:slug', async (request, reply) => {
    const record = await prisma.eventItem.findFirst({
      where: {
        slug: request.params.slug,
        status: 'published',
      },
    });

    if (!record) {
      return reply.status(404).send({ message: 'Мероприятие не найдено', code: 'NOT_FOUND' });
    }

    return toEventItemDto(record);
  });
};
