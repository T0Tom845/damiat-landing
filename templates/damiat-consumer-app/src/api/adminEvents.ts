import type { AdminEventDraft } from '../../../../blocks/marketing/AdminContentEditorBlock/AdminContentEditor.types';
import { apiFetch } from './http';

interface AdminEventListResponse {
  items: AdminEventDraft[];
}

type EventWriteBody = Omit<AdminEventDraft, 'id' | 'kind' | 'updatedAt'>;

function eventDraftToBody(draft: AdminEventDraft): EventWriteBody {
  const {
    id: _id,
    kind: _kind,
    updatedAt: _updatedAt,
    title,
    status,
    slug,
    seoTitle,
    anchorNav,
    format,
    date,
    eventTitle,
    location,
    href,
    paragraphs,
  } = draft;

  return {
    title,
    status,
    slug,
    seoTitle,
    anchorNav,
    format,
    date,
    eventTitle,
    location,
    href,
    paragraphs,
  };
}

export function isNewAdminEvent(draft: AdminEventDraft): boolean {
  return draft.id.startsWith('new-');
}

export async function listAdminEvents(): Promise<AdminEventDraft[]> {
  const data = await apiFetch<AdminEventListResponse>('/admin/events');
  return data.items;
}

export async function getAdminEvent(id: string): Promise<AdminEventDraft> {
  return apiFetch<AdminEventDraft>(`/admin/events/${encodeURIComponent(id)}`);
}

export async function createAdminEvent(draft: AdminEventDraft): Promise<AdminEventDraft> {
  return apiFetch<AdminEventDraft>('/admin/events', {
    method: 'POST',
    body: JSON.stringify(eventDraftToBody(draft)),
  });
}

export async function updateAdminEvent(
  id: string,
  draft: AdminEventDraft,
): Promise<AdminEventDraft> {
  return apiFetch<AdminEventDraft>(`/admin/events/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(eventDraftToBody(draft)),
  });
}

export async function deleteAdminEvent(id: string): Promise<void> {
  await apiFetch<void>(`/admin/events/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function persistAdminEvent(draft: AdminEventDraft): Promise<AdminEventDraft> {
  if (isNewAdminEvent(draft)) {
    return createAdminEvent(draft);
  }
  return updateAdminEvent(draft.id, draft);
}
