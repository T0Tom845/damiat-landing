import { betterAuth } from 'better-auth';
import { APIError } from 'better-auth/api';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { admin } from 'better-auth/plugins';
import { config } from './config.js';
import {
  canSignInWithPasswordStatus,
  passwordSignInBlockedMessage,
} from './lib/password-status-auth.js';
import { prisma } from './lib/prisma.js';
import type { PasswordStatus } from './types/user.js';

export const auth = betterAuth({
  secret: config.betterAuthSecret,
  baseURL: config.betterAuthUrl,
  trustedOrigins: config.trustedOrigins,
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  user: {
    additionalFields: {
      organization: {
        type: 'string',
        required: false,
      },
      passwordStatus: {
        type: 'string',
        required: false,
        defaultValue: 'pending',
      },
    },
  },
  plugins: [
    admin({
      defaultRole: 'user',
      adminRoles: ['admin'],
    }),
  ],
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { passwordStatus: true },
          });

          if (!user) {
            return false;
          }

          const passwordStatus = user.passwordStatus as PasswordStatus;
          if (!canSignInWithPasswordStatus(passwordStatus)) {
            throw new APIError('FORBIDDEN', {
              message: passwordSignInBlockedMessage(passwordStatus),
            });
          }
        },
        after: async (session) => {
          await prisma.user.update({
            where: { id: session.userId },
            data: { lastLoginAt: new Date() },
          });
        },
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
