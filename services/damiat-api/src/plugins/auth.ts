import type { FastifyReply, FastifyRequest } from 'fastify';
import { requireSession } from './better-auth.js';

export async function requireAdmin(request: FastifyRequest, reply: FastifyReply) {
  const session = await requireSession(request, reply);
  if (!session) {
    return null;
  }

  const role = session.user.role;
  if (role !== 'admin') {
    reply.status(403).send({ message: 'Недостаточно прав', code: 'FORBIDDEN' });
    return null;
  }

  return session;
}
