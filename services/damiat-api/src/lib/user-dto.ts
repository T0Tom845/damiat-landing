import type { PasswordStatus as PrismaPasswordStatus, User } from '@prisma/client';
import type { AdminUserDto, ApiUserRole, PasswordStatus } from '../types/user.js';

const ROLE_LABELS: Record<ApiUserRole, string> = {
  user: 'Оператор',
  manager: 'Менеджер',
  admin: 'Администратор',
};

const ROLE_VALUES: Record<string, ApiUserRole> = {
  user: 'user',
  manager: 'manager',
  admin: 'admin',
  Оператор: 'user',
  Менеджер: 'manager',
  Администратор: 'admin',
};

export type BetterAuthRole = 'user' | 'admin';

export function toBetterAuthRole(role: ApiUserRole): BetterAuthRole {
  return role === 'admin' ? 'admin' : 'user';
}

export function toApiRole(role: string): ApiUserRole {
  return ROLE_VALUES[role] ?? 'user';
}

export function toRoleLabel(role: string): string {
  const apiRole = toApiRole(role);
  return ROLE_LABELS[apiRole];
}

function toPasswordStatus(status: PrismaPasswordStatus): PasswordStatus {
  if (status === 'active' || status === 'expired') {
    return status;
  }
  return 'pending';
}

function formatLastLogin(date: Date | null | undefined): string | undefined {
  if (!date) {
    return undefined;
  }
  return date.toISOString().slice(0, 10);
}

export function toAdminUserDto(user: User): AdminUserDto {
  return {
    id: user.id,
    organization: user.organization?.trim() || '—',
    email: user.email,
    role: toRoleLabel(user.role),
    passwordStatus: toPasswordStatus(user.passwordStatus),
    lastLogin: formatLastLogin(user.lastLoginAt),
  };
}

export function deriveUserName(organization: string, email: string): string {
  const trimmed = organization.trim();
  if (trimmed && trimmed !== '—') {
    return trimmed;
  }
  return email.split('@')[0] ?? email;
}

export function generateTemporaryPassword(): string {
  return `Dmt-${Math.random().toString(36).slice(2, 10)}!`;
}
