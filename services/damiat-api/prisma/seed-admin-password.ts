import { hashPassword } from 'better-auth/crypto';
import type { PrismaClient } from '@prisma/client';

export const SEED_ADMIN_EMAIL = 'admin@damiat.ru';

/** Documented in .env.example — local dev default when env is copied from example. */
export const SEED_ADMIN_PASSWORD_DEV_DEFAULT = 'Dmt-Local-Admin-8vK3nQx2!';

const MIN_LENGTH = 12;

export function readSeedAdminPassword(): string {
  const fromEnv = process.env.DAMIAT_SEED_ADMIN_PASSWORD?.trim();

  if (process.env.NODE_ENV === 'production' && !fromEnv) {
    throw new Error('Set DAMIAT_SEED_ADMIN_PASSWORD before seeding production');
  }

  const password = fromEnv || SEED_ADMIN_PASSWORD_DEV_DEFAULT;

  if (password.length < MIN_LENGTH) {
    throw new Error(`DAMIAT_SEED_ADMIN_PASSWORD must be at least ${MIN_LENGTH} characters`);
  }

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (!hasUpper || !hasLower || !hasDigit || !hasSymbol) {
    throw new Error(
      'DAMIAT_SEED_ADMIN_PASSWORD must include uppercase, lowercase, digit, and symbol',
    );
  }

  if (password === 'admin123' || (process.env.NODE_ENV === 'production' && password === SEED_ADMIN_PASSWORD_DEV_DEFAULT)) {
    throw new Error('Refusing weak or dev-default DAMIAT_SEED_ADMIN_PASSWORD for this environment');
  }

  return password;
}

export async function updateCredentialPassword(
  prisma: PrismaClient,
  userId: string,
  password: string,
): Promise<void> {
  const hashed = await hashPassword(password);
  const result = await prisma.account.updateMany({
    where: { userId, providerId: 'credential' },
    data: { password: hashed },
  });

  if (result.count === 0) {
    throw new Error(`Credential account not found for user ${userId}`);
  }
}
