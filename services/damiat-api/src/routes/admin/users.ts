import { Prisma } from '@prisma/client';
import { fromNodeHeaders } from 'better-auth/node';
import type { FastifyPluginAsync } from 'fastify';
import type { FastifyRequest } from 'fastify';
import { auth } from '../../auth.js';
import {
  deriveUserName,
  generateTemporaryPassword,
  toAdminUserDto,
  toApiRole,
  toBetterAuthRole,
} from '../../lib/user-dto.js';
import { validateCreateUserBody, validateUpdateUserBody } from '../../lib/user-validation.js';
import { prisma } from '../../lib/prisma.js';
import { getSessionFromRequest } from '../../plugins/better-auth.js';
import { requireAdmin } from '../../plugins/auth.js';
import type { PasswordStatus } from '../../types/user.js';

async function loadAdminUserDto(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return null;
  }

  return toAdminUserDto(user);
}

function authHeaders(request: FastifyRequest) {
  return fromNodeHeaders(request.headers);
}

function resolvePasswordStatus(
  explicit: PasswordStatus | undefined,
  hasPassword: boolean,
): PasswordStatus {
  if (explicit) {
    return explicit;
  }
  return hasPassword ? 'active' : 'pending';
}

export const adminUserRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', async (request, reply) => {
    const session = await requireAdmin(request, reply);
    if (!session) {
      return reply;
    }
  });

  app.get('/api/admin/users', async () => {
    const records = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return {
      items: records.map((record) => toAdminUserDto(record)),
    };
  });

  app.get<{ Params: { id: string } }>('/api/admin/users/:id', async (request, reply) => {
    const dto = await loadAdminUserDto(request.params.id);
    if (!dto) {
      return reply.status(404).send({ message: 'Пользователь не найден', code: 'NOT_FOUND' });
    }
    return dto;
  });

  app.post('/api/admin/users', async (request, reply) => {
    const parsed = validateCreateUserBody(request.body);
    if (!parsed.ok) {
      return reply.status(400).send({ message: parsed.message, code: 'VALIDATION_ERROR' });
    }

    const body = parsed.data;
    const password = body.password ?? generateTemporaryPassword();
    const passwordStatus = resolvePasswordStatus(body.passwordStatus, Boolean(body.password));
    const apiRole = toApiRole(body.role);
    const name = deriveUserName(body.organization, body.email);

    try {
      const created = await auth.api.createUser({
        body: {
          email: body.email,
          password,
          name,
          role: toBetterAuthRole(apiRole),
          data: {
            organization: body.organization,
            passwordStatus,
          },
        },
        headers: authHeaders(request),
      });

      const userId = created.user.id;
      await prisma.user.update({
        where: { id: userId },
        data: {
          organization: body.organization,
          passwordStatus,
          emailVerified: true,
          role: apiRole,
        },
      });

      const dto = await loadAdminUserDto(userId);
      return reply.status(201).send(dto);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return reply.status(409).send({
          message: 'Пользователь с таким email уже существует',
          code: 'EMAIL_CONFLICT',
        });
      }
      throw error;
    }
  });

  app.put<{ Params: { id: string } }>('/api/admin/users/:id', async (request, reply) => {
    const existing = await prisma.user.findUnique({
      where: { id: request.params.id },
    });

    if (!existing) {
      return reply.status(404).send({ message: 'Пользователь не найден', code: 'NOT_FOUND' });
    }

    const parsed = validateUpdateUserBody(request.body);
    if (!parsed.ok) {
      return reply.status(400).send({ message: parsed.message, code: 'VALIDATION_ERROR' });
    }

    const body = parsed.data;
    const headers = authHeaders(request);
    const prismaData: Prisma.UserUpdateInput = {};

    try {
      if (body.role !== undefined) {
        const apiRole = toApiRole(body.role);
        await auth.api.setRole({
          body: {
            userId: existing.id,
            role: toBetterAuthRole(apiRole),
          },
          headers,
        });
        prismaData.role = apiRole;
      }

      if (body.password) {
        await auth.api.setUserPassword({
          body: {
            userId: existing.id,
            newPassword: body.password,
          },
          headers,
        });
      }

      if (body.organization !== undefined) {
        prismaData.organization = body.organization;
        prismaData.name = deriveUserName(body.organization, body.email ?? existing.email);
      }

      if (body.email !== undefined) {
        prismaData.email = body.email;
      }

      if (body.passwordStatus !== undefined) {
        prismaData.passwordStatus = body.passwordStatus;
      } else if (body.password) {
        prismaData.passwordStatus = 'active';
      }

      if (Object.keys(prismaData).length > 0) {
        await prisma.user.update({
          where: { id: existing.id },
          data: prismaData,
        });
      }

      const dto = await loadAdminUserDto(existing.id);
      return dto;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return reply.status(409).send({
          message: 'Пользователь с таким email уже существует',
          code: 'EMAIL_CONFLICT',
        });
      }
      throw error;
    }
  });

  app.delete<{ Params: { id: string } }>('/api/admin/users/:id', async (request, reply) => {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return reply.status(401).send({ message: 'Требуется авторизация', code: 'UNAUTHORIZED' });
    }

    const existing = await prisma.user.findUnique({
      where: { id: request.params.id },
    });

    if (!existing) {
      return reply.status(404).send({ message: 'Пользователь не найден', code: 'NOT_FOUND' });
    }

    if (existing.id === session.user.id) {
      return reply.status(400).send({
        message: 'Нельзя удалить текущего пользователя',
        code: 'SELF_DELETE_FORBIDDEN',
      });
    }

    await auth.api.removeUser({
      body: { userId: existing.id },
      headers: authHeaders(request),
    });

    return reply.status(204).send();
  });
};
