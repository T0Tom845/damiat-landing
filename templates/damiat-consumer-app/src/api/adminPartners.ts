import type { AdminPartnerRecord } from '../../../../blocks/marketing/AdminContentEditorBlock/AdminContentEditor.types';
import { apiFetch } from './http';

interface PartnerApiDto {
  id: string;
  kind: 'partner';
  name: string;
  imageSrc?: string;
  href?: string;
  updatedAt: string;
}

interface AdminPartnerListResponse {
  items: PartnerApiDto[];
}

function toAdminPartnerRecord(dto: PartnerApiDto): AdminPartnerRecord {
  return {
    id: dto.id,
    name: dto.name,
    imageSrc: dto.imageSrc,
    href: dto.href,
  };
}

export async function listAdminPartners(): Promise<AdminPartnerRecord[]> {
  const data = await apiFetch<AdminPartnerListResponse>('/admin/partners');
  return data.items.map(toAdminPartnerRecord);
}

export async function getAdminPartner(id: string): Promise<AdminPartnerRecord> {
  const dto = await apiFetch<PartnerApiDto>(`/admin/partners/${encodeURIComponent(id)}`);
  return toAdminPartnerRecord(dto);
}

export async function createAdminPartner(input: {
  name: string;
  logo: File;
  href?: string;
}): Promise<AdminPartnerRecord> {
  const form = new FormData();
  form.append('name', input.name);
  form.append('logo', input.logo);
  if (input.href?.trim()) {
    form.append('href', input.href.trim());
  }

  const dto = await apiFetch<PartnerApiDto>('/admin/partners', {
    method: 'POST',
    body: form,
  });
  return toAdminPartnerRecord(dto);
}

export async function deleteAdminPartner(id: string): Promise<void> {
  await apiFetch<void>(`/admin/partners/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
