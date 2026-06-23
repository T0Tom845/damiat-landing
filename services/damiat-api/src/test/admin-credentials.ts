/** Shared with prisma seed — keep in sync with services/damiat-api/.env.example */
export const SEED_ADMIN_EMAIL = 'admin@damiat.ru';

/** Alias for integration tests */
export const ADMIN_EMAIL = SEED_ADMIN_EMAIL;

export const SEED_ADMIN_PASSWORD_DEV_DEFAULT = 'Dmt-Local-Admin-8vK3nQx2!';

export function readSeedAdminPasswordForTests(): string {
  return process.env.DAMIAT_SEED_ADMIN_PASSWORD?.trim() || SEED_ADMIN_PASSWORD_DEV_DEFAULT;
}
