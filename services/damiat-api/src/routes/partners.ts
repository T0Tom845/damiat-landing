import type { FastifyPluginAsync } from 'fastify';

import { toPartnerDto } from '../lib/partner-dto.js';

import { prisma } from '../lib/prisma.js';



export const publicPartnerRoutes: FastifyPluginAsync = async (app) => {

  app.get('/api/partners', async () => {

    const records = await prisma.partner.findMany({

      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],

    });



    return {

      items: records.map(toPartnerDto),

    };

  });



  app.get<{ Params: { id: string } }>('/api/partners/:id', async (request, reply) => {

    const record = await prisma.partner.findUnique({

      where: { id: request.params.id },

    });



    if (!record) {

      return reply.status(404).send({ message: 'Партнёр не найден', code: 'NOT_FOUND' });

    }



    return toPartnerDto(record);

  });

};


