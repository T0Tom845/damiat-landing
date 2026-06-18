import type { AuthUser, UserRole } from './types';

export interface DamiatSessionPayload {
  user: {
    id: string;
    email: string;
    name: string;
    role?: string | null;
    organization?: string | null;
  };
}

function normalizeRole(role: string | null | undefined): UserRole {
  return role === 'admin' ? 'admin' : 'user';
}

export function mapSessionUser(session: DamiatSessionPayload | null | undefined): AuthUser | null {
  if (!session?.user) return null;

  const user = session.user;
  const organization =
    typeof user.organization === 'string' ? user.organization : null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: normalizeRole(user.role),
    organization,
  };
}
