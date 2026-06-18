import { fromNodeHeaders } from 'better-auth/node';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { auth } from '../auth.js';
import { config } from '../config.js';

export async function registerBetterAuthHandler(app: FastifyInstance) {
  app.route({
    method: ['GET', 'POST'],
    url: '/api/auth/*',
    async handler(request, reply) {
      try {
        const url = new URL(request.url, config.betterAuthUrl);
        const headers = fromNodeHeaders(request.headers);

        const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
        const body =
          hasBody && request.body !== undefined && request.body !== null
            ? JSON.stringify(request.body)
            : undefined;

        const req = new Request(url.toString(), {
          method: request.method,
          headers,
          body,
        });

        const response = await auth.handler(req);

        reply.status(response.status);
        response.headers.forEach((value, key) => {
          reply.header(key, value);
        });

        if (!response.body) {
          return reply.send();
        }

        const text = await response.text();
        const contentType = response.headers.get('content-type') ?? '';
        if (contentType.includes('application/json')) {
          return reply.send(JSON.parse(text));
        }

        return reply.send(text);
      } catch (error) {
        app.log.error(error, 'Better Auth handler failed');
        return reply.status(500).send({
          message: 'Ошибка аутентификации',
          code: 'AUTH_FAILURE',
        });
      }
    },
  });
}

export async function getSessionFromRequest(request: FastifyRequest) {
  return auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });
}

export async function requireSession(request: FastifyRequest, reply: FastifyReply) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    reply.status(401).send({ message: 'Требуется авторизация', code: 'UNAUTHORIZED' });
    return null;
  }
  return session;
}
