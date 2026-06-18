import type { FastifyPluginAsync } from 'fastify';
import { toCaseStudyDto } from '../lib/case-dto.js';
import { prisma } from '../lib/prisma.js';

export const publicCaseRoutes: FastifyPluginAsync = async (app) => {
  app.get('/api/cases', async () => {
    const records = await prisma.caseStudy.findMany({
      where: { status: 'published' },
      orderBy: { updatedAt: 'desc' },
    });

    return {
      items: records.map(toCaseStudyDto),
    };
  });

  app.get<{ Params: { slug: string } }>('/api/cases/:slug', async (request, reply) => {
    const record = await prisma.caseStudy.findFirst({
      where: {
        slug: request.params.slug,
        status: 'published',
      },
    });

    if (!record) {
      return reply.status(404).send({ message: 'Кейс не найден', code: 'NOT_FOUND' });
    }

    return toCaseStudyDto(record);
  });
};
