import { Prisma } from '@prisma/client';
import type { FastifyPluginAsync } from 'fastify';
import {
  buildEventContentFromBody,
  mergeEventContent,
  parseStoredEventContent,
  toEventItemDto,
} from '../../lib/event-dto.js';
import { validateCreateEventBody, validateUpdateEventBody } from '../../lib/event-validation.js';
import { prisma } from '../../lib/prisma.js';
import { requireAdmin } from '../../plugins/auth.js';

export const adminEventRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', async (request, reply) => {
    const session = await requireAdmin(request, reply);
    if (!session) {
      return reply;
    }
  });

  app.get('/api/admin/events', async () => {
    const records = await prisma.eventItem.findMany({
      orderBy: { updatedAt: 'desc' },
    });

    return {
      items: records.map(toEventItemDto),
    };
  });

  app.get<{ Params: { id: string } }>('/api/admin/events/:id', async (request, reply) => {
    const record = await prisma.eventItem.findUnique({
      where: { id: request.params.id },
    });

    if (!record) {
      return reply.status(404).send({ message: 'Мероприятие не найдено', code: 'NOT_FOUND' });
    }

    return toEventItemDto(record);
  });

  app.post('/api/admin/events', async (request, reply) => {
    const parsed = validateCreateEventBody(request.body);
    if (!parsed.ok) {
      return reply.status(400).send({ message: parsed.message, code: 'VALIDATION_ERROR' });
    }

    const body = parsed.data;
    const content = buildEventContentFromBody(body);

    try {
      const record = await prisma.eventItem.create({
        data: {
          slug: body.slug,
          title: body.title,
          status: body.status ?? 'draft',
          seoTitle: body.seoTitle ?? body.title,
          content: content as unknown as Prisma.InputJsonValue,
        },
      });

      return reply.status(201).send(toEventItemDto(record));
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return reply.status(409).send({
          message: 'Мероприятие с таким slug уже существует',
          code: 'SLUG_CONFLICT',
        });
      }
      throw error;
    }
  });

  app.put<{ Params: { id: string } }>('/api/admin/events/:id', async (request, reply) => {
    const existing = await prisma.eventItem.findUnique({
      where: { id: request.params.id },
    });

    if (!existing) {
      return reply.status(404).send({ message: 'Мероприятие не найдено', code: 'NOT_FOUND' });
    }

    const parsed = validateUpdateEventBody(request.body);
    if (!parsed.ok) {
      return reply.status(400).send({ message: parsed.message, code: 'VALIDATION_ERROR' });
    }

    const body = parsed.data;
    const currentContent = parseStoredEventContent(existing);
    const content = mergeEventContent(currentContent, body);

    try {
      const record = await prisma.eventItem.update({
        where: { id: request.params.id },
        data: {
          slug: body.slug ?? existing.slug,
          title: body.title ?? existing.title,
          status: body.status ?? existing.status,
          seoTitle: body.seoTitle ?? existing.seoTitle,
          content: content as unknown as Prisma.InputJsonValue,
        },
      });

      return toEventItemDto(record);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return reply.status(409).send({
          message: 'Мероприятие с таким slug уже существует',
          code: 'SLUG_CONFLICT',
        });
      }
      throw error;
    }
  });

  app.delete<{ Params: { id: string } }>('/api/admin/events/:id', async (request, reply) => {
    const existing = await prisma.eventItem.findUnique({
      where: { id: request.params.id },
    });

    if (!existing) {
      return reply.status(404).send({ message: 'Мероприятие не найдено', code: 'NOT_FOUND' });
    }

    await prisma.eventItem.delete({
      where: { id: request.params.id },
    });

    return reply.status(204).send();
  });
};
