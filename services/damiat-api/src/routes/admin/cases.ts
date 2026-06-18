import { Prisma } from '@prisma/client';
import type { FastifyPluginAsync } from 'fastify';
import {
  buildCaseContentFromBody,
  mergeCaseContent,
  parseStoredContent,
  toCaseStudyDto,
} from '../../lib/case-dto.js';
import { validateCreateCaseBody, validateUpdateCaseBody } from '../../lib/case-validation.js';
import { prisma } from '../../lib/prisma.js';
import { requireAdmin } from '../../plugins/auth.js';

export const adminCaseRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', async (request, reply) => {
    const session = await requireAdmin(request, reply);
    if (!session) {
      return reply;
    }
  });

  app.get('/api/admin/cases', async () => {
    const records = await prisma.caseStudy.findMany({
      orderBy: { updatedAt: 'desc' },
    });

    return {
      items: records.map(toCaseStudyDto),
    };
  });

  app.get<{ Params: { id: string } }>('/api/admin/cases/:id', async (request, reply) => {
    const record = await prisma.caseStudy.findUnique({
      where: { id: request.params.id },
    });

    if (!record) {
      return reply.status(404).send({ message: 'Кейс не найден', code: 'NOT_FOUND' });
    }

    return toCaseStudyDto(record);
  });

  app.post('/api/admin/cases', async (request, reply) => {
    const parsed = validateCreateCaseBody(request.body);
    if (!parsed.ok) {
      return reply.status(400).send({ message: parsed.message, code: 'VALIDATION_ERROR' });
    }

    const body = parsed.data;
    const content = buildCaseContentFromBody(body);

    try {
      const record = await prisma.caseStudy.create({
        data: {
          slug: body.slug,
          title: body.title,
          status: body.status ?? 'draft',
          seoTitle: body.seoTitle ?? body.title,
          content: content as unknown as Prisma.InputJsonValue,
        },
      });

      return reply.status(201).send(toCaseStudyDto(record));
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return reply.status(409).send({
          message: 'Кейс с таким slug уже существует',
          code: 'SLUG_CONFLICT',
        });
      }
      throw error;
    }
  });

  app.put<{ Params: { id: string } }>('/api/admin/cases/:id', async (request, reply) => {
    const existing = await prisma.caseStudy.findUnique({
      where: { id: request.params.id },
    });

    if (!existing) {
      return reply.status(404).send({ message: 'Кейс не найден', code: 'NOT_FOUND' });
    }

    const parsed = validateUpdateCaseBody(request.body);
    if (!parsed.ok) {
      return reply.status(400).send({ message: parsed.message, code: 'VALIDATION_ERROR' });
    }

    const body = parsed.data;
    const currentContent = parseStoredContent(existing);
    const content = mergeCaseContent(currentContent, body);

    try {
      const record = await prisma.caseStudy.update({
        where: { id: request.params.id },
        data: {
          slug: body.slug ?? existing.slug,
          title: body.title ?? existing.title,
          status: body.status ?? existing.status,
          seoTitle: body.seoTitle ?? existing.seoTitle,
          content: content as unknown as Prisma.InputJsonValue,
        },
      });

      return toCaseStudyDto(record);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return reply.status(409).send({
          message: 'Кейс с таким slug уже существует',
          code: 'SLUG_CONFLICT',
        });
      }
      throw error;
    }
  });

  app.delete<{ Params: { id: string } }>('/api/admin/cases/:id', async (request, reply) => {
    const existing = await prisma.caseStudy.findUnique({
      where: { id: request.params.id },
    });

    if (!existing) {
      return reply.status(404).send({ message: 'Кейс не найден', code: 'NOT_FOUND' });
    }

    await prisma.caseStudy.delete({
      where: { id: request.params.id },
    });

    return reply.status(204).send();
  });
};
