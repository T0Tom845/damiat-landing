import type { AdminUserRecord } from '../../../../blocks/marketing/AdminContentEditorBlock/AdminContentEditor.types';
import { apiFetch } from './http';

interface AdminUserListResponse {
  items: AdminUserRecord[];
}

export interface AdminUserWriteBody {
  organization: string;
  email: string;
  role: string;
  password?: string;
  passwordStatus?: AdminUserRecord['passwordStatus'];
}

function userRecordToBody(record: AdminUserRecord, password?: string): AdminUserWriteBody {
  return {
    organization: record.organization === '—' ? '' : record.organization,
    email: record.email,
    role: record.role,
    passwordStatus: record.passwordStatus,
    ...(password ? { password } : {}),
  };
}

export function isNewAdminUser(record: AdminUserRecord): boolean {
  return record.id.startsWith('new-');
}

export async function listAdminUsers(): Promise<AdminUserRecord[]> {
  const data = await apiFetch<AdminUserListResponse>('/admin/users');
  return data.items;
}

export async function getAdminUser(id: string): Promise<AdminUserRecord> {
  return apiFetch<AdminUserRecord>(`/admin/users/${encodeURIComponent(id)}`);
}

export async function createAdminUser(
  record: AdminUserRecord,
  password?: string,
): Promise<AdminUserRecord> {
  return apiFetch<AdminUserRecord>('/admin/users', {
    method: 'POST',
    body: JSON.stringify(userRecordToBody(record, password)),
  });
}

export async function updateAdminUser(
  id: string,
  record: AdminUserRecord,
  password?: string,
): Promise<AdminUserRecord> {
  return apiFetch<AdminUserRecord>(`/admin/users/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(userRecordToBody(record, password)),
  });
}

export async function deleteAdminUser(id: string): Promise<void> {
  await apiFetch<void>(`/admin/users/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function persistAdminUser(
  record: AdminUserRecord,
  password?: string,
): Promise<AdminUserRecord> {
  if (isNewAdminUser(record)) {
    return createAdminUser(record, password);
  }
  return updateAdminUser(record.id, record, password);
}
