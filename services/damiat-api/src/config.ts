import 'dotenv/config';

export const isProduction = process.env.NODE_ENV === 'production';

const DEV_APP_ORIGINS = [
  'http://127.0.0.1:5175',
  'http://localhost:5175',
] as const;

const DEV_AUTH_SECRET = 'damiat-dev-secret-change-in-production-min-32-chars';

function requireEnv(name: string, value: string | undefined): string {
  if (!value?.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

function readPort(): number {
  const raw = process.env.PORT ?? '3001';
  const port = Number.parseInt(raw, 10);
  if (!Number.isFinite(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT: ${raw}`);
  }
  return port;
}

function readOriginsFromEnv(): string[] {
  const raw = process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? process.env.CORS_ORIGIN;
  if (typeof raw !== 'string' || !raw.trim()) {
    return [];
  }
  return raw.split(',').map((item) => item.trim()).filter(Boolean);
}

function readTrustedOrigins(): string[] {
  const fromEnv = readOriginsFromEnv();

  if (isProduction) {
    if (fromEnv.length === 0) {
      throw new Error(
        'Set BETTER_AUTH_TRUSTED_ORIGINS or CORS_ORIGIN in production (comma-separated HTTPS origins)',
      );
    }
    return [...new Set(fromEnv)];
  }

  return [...new Set([...DEV_APP_ORIGINS, ...fromEnv])];
}

function readCorsOrigin(): string | string[] | boolean {
  const raw = process.env.CORS_ORIGIN;
  if (typeof raw === 'string' && raw.trim()) {
    const origins = raw.split(',').map((item) => item.trim()).filter(Boolean);
    return origins.length === 1 ? origins[0]! : origins;
  }

  if (isProduction) {
    throw new Error('Set CORS_ORIGIN in production (comma-separated HTTPS origins)');
  }

  return readTrustedOrigins();
}

function readBetterAuthSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET ?? process.env.JWT_SECRET;
  if (isProduction) {
    const value = requireEnv('BETTER_AUTH_SECRET', secret);
    if (value.length < 32) {
      throw new Error('BETTER_AUTH_SECRET must be at least 32 characters in production');
    }
    return value;
  }
  return secret ?? DEV_AUTH_SECRET;
}

function readBetterAuthUrl(): string {
  const url = process.env.BETTER_AUTH_URL;
  if (isProduction) {
    return requireEnv('BETTER_AUTH_URL', url);
  }
  return url ?? 'http://127.0.0.1:5175';
}

function readDatabaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL;
  if (isProduction) {
    return requireEnv('DATABASE_URL', url);
  }
  return url;
}

export const config = {
  host: process.env.HOST ?? '0.0.0.0',
  port: readPort(),
  corsOrigin: readCorsOrigin(),
  databaseUrl: readDatabaseUrl(),
  betterAuthSecret: readBetterAuthSecret(),
  /** Public URL браузера (reverse proxy), не внутренний :3001 */
  betterAuthUrl: readBetterAuthUrl(),
  trustedOrigins: readTrustedOrigins(),
  serviceName: '@damiat/api',
  version: '0.1.0',
} as const;
