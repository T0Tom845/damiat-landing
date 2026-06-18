import 'dotenv/config';

function readPort(): number {
  const raw = process.env.PORT ?? '3001';
  const port = Number.parseInt(raw, 10);
  if (!Number.isFinite(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT: ${raw}`);
  }
  return port;
}

const DEV_APP_ORIGINS = [
  'http://127.0.0.1:5175',
  'http://localhost:5175',
] as const;

function readTrustedOrigins(): string[] {
  const raw = process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? process.env.CORS_ORIGIN;
  const fromEnv =
    typeof raw === 'string' && raw.trim()
      ? raw.split(',').map((item) => item.trim()).filter(Boolean)
      : [];

  const merged = [...DEV_APP_ORIGINS, ...fromEnv];
  return [...new Set(merged)];
}

export const config = {
  host: process.env.HOST ?? '0.0.0.0',
  port: readPort(),
  corsOrigin: process.env.CORS_ORIGIN ?? readTrustedOrigins(),
  databaseUrl: process.env.DATABASE_URL,
  betterAuthSecret:
    process.env.BETTER_AUTH_SECRET ??
    process.env.JWT_SECRET ??
    'damiat-dev-secret-change-in-production-min-32-chars',
  /** Public URL браузера (Vite proxy), не внутренний :3001 */
  betterAuthUrl: process.env.BETTER_AUTH_URL ?? 'http://127.0.0.1:5175',
  trustedOrigins: readTrustedOrigins(),
  serviceName: '@damiat/api',
  version: '0.1.0',
} as const;
