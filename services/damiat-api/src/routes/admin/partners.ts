import multipart from '@fastify/multipart';

import type { FastifyPluginAsync } from 'fastify';

import { toPartnerDto } from '../../lib/partner-dto.js';

import {

  buildPartnerLogoFilename,

  deletePartnerLogo,

  savePartnerLogo,

  validatePartnerLogoUpload,

} from '../../lib/partner-logo.js';

import { parsePartnerMultipart } from '../../lib/partner-multipart.js';

import {

  validateCreatePartnerFields,

  validateUpdatePartnerFields,

} from '../../lib/partner-validation.js';

import { prisma } from '../../lib/prisma.js';

import { requireAdmin } from '../../plugins/auth.js';



export const adminPartnerRoutes: FastifyPluginAsync = async (app) => {

  await app.register(multipart, {

    limits: {

      fileSize: 2 * 1024 * 1024,

      files: 1,

    },

  });



  app.addHook('preHandler', async (request, reply) => {

    const session = await requireAdmin(request, reply);

    if (!session) {

      return reply;

    }

  });



  app.get('/api/admin/partners', async () => {

    const records = await prisma.partner.findMany({

      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],

    });



    return {

      items: records.map(toPartnerDto),

    };

  });



  app.get<{ Params: { id: string } }>('/api/admin/partners/:id', async (request, reply) => {

    const record = await prisma.partner.findUnique({

      where: { id: request.params.id },

    });



    if (!record) {

      return reply.status(404).send({ message: 'Партнёр не найден', code: 'NOT_FOUND' });

    }



    return toPartnerDto(record);

  });



  app.post('/api/admin/partners', async (request, reply) => {

    const { fields, logo } = await parsePartnerMultipart(request);



    const parsed = validateCreatePartnerFields(fields);

    if (!parsed.ok) {

      return reply.status(400).send({ message: parsed.message, code: 'VALIDATION_ERROR' });

    }



    if (!logo) {

      return reply.status(400).send({

        message: 'Логотип обязателен при создании партнёра',

        code: 'VALIDATION_ERROR',

      });

    }



    const logoValidation = validatePartnerLogoUpload(logo.mimetype, logo.buffer.length, logo.filename);

    if (!logoValidation.ok) {

      return reply.status(400).send({ message: logoValidation.message, code: 'VALIDATION_ERROR' });

    }



    const record = await prisma.partner.create({

      data: {

        name: parsed.data.name,

        href: parsed.data.href,

      },

    });



    try {

      const logoFilename = await savePartnerLogo(

        record.id,

        logo.buffer,

        logoValidation.extension,

      );



      const updated = await prisma.partner.update({

        where: { id: record.id },

        data: { logoFilename },

      });



      return reply.status(201).send(toPartnerDto(updated));

    } catch (error) {

      await deletePartnerLogo(buildPartnerLogoFilename(record.id, logoValidation.extension)).catch(() => {});

      await prisma.partner.delete({ where: { id: record.id } }).catch(() => {});

      throw error;

    }

  });



  app.put<{ Params: { id: string } }>('/api/admin/partners/:id', async (request, reply) => {

    const existing = await prisma.partner.findUnique({

      where: { id: request.params.id },

    });



    if (!existing) {

      return reply.status(404).send({ message: 'Партнёр не найден', code: 'NOT_FOUND' });

    }



    const contentType = request.headers['content-type'] ?? '';

    let fields: Record<string, string> = {};

    let logo: Awaited<ReturnType<typeof parsePartnerMultipart>>['logo'];



    if (contentType.includes('multipart/form-data')) {

      const parsedMultipart = await parsePartnerMultipart(request);

      fields = parsedMultipart.fields;

      logo = parsedMultipart.logo;

    } else if (request.body && typeof request.body === 'object') {

      const body = request.body as Record<string, unknown>;

      if (body.name !== undefined) {

        fields.name = String(body.name);

      }

      if (body.href !== undefined) {

        fields.href = String(body.href);

      }

    }



    const parsed = validateUpdatePartnerFields(fields);

    if (!parsed.ok) {

      return reply.status(400).send({ message: parsed.message, code: 'VALIDATION_ERROR' });

    }



    if (

      parsed.data.name === undefined &&

      parsed.data.href === undefined &&

      !logo

    ) {

      return reply.status(400).send({

        message: 'Укажите name, href или новый логотип',

        code: 'VALIDATION_ERROR',

      });

    }



    let logoFilename = existing.logoFilename;



    if (logo) {

      const logoValidation = validatePartnerLogoUpload(

        logo.mimetype,

        logo.buffer.length,

        logo.filename,

      );

      if (!logoValidation.ok) {

        return reply.status(400).send({ message: logoValidation.message, code: 'VALIDATION_ERROR' });

      }



      const previousLogoFilename = existing.logoFilename;

      logoFilename = await savePartnerLogo(

        existing.id,

        logo.buffer,

        logoValidation.extension,

      );

      await deletePartnerLogo(previousLogoFilename);

    }



    const record = await prisma.partner.update({

      where: { id: existing.id },

      data: {

        name: parsed.data.name ?? existing.name,

        href: parsed.data.href !== undefined ? parsed.data.href : existing.href,

        logoFilename,

      },

    });



    return toPartnerDto(record);

  });



  app.delete<{ Params: { id: string } }>('/api/admin/partners/:id', async (request, reply) => {

    const existing = await prisma.partner.findUnique({

      where: { id: request.params.id },

    });



    if (!existing) {

      return reply.status(404).send({ message: 'Партнёр не найден', code: 'NOT_FOUND' });

    }



    await deletePartnerLogo(existing.logoFilename);

    await prisma.partner.delete({

      where: { id: existing.id },

    });



    return reply.status(204).send();

  });

};

