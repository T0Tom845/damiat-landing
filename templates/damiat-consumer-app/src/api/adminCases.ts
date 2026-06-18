import type { AdminCaseDraft } from '../../../../blocks/marketing/AdminContentEditorBlock/AdminContentEditor.types';
import { apiFetch } from './http';

interface AdminCaseListResponse {
  items: AdminCaseDraft[];
}

type CaseWriteBody = Omit<AdminCaseDraft, 'id' | 'kind' | 'updatedAt'>;

function caseDraftToBody(draft: AdminCaseDraft): CaseWriteBody {
  const {
    id: _id,
    kind: _kind,
    updatedAt: _updatedAt,
    title,
    status,
    slug,
    seoTitle,
    anchorNav,
    heroBreadcrumbs,
    heroTitle,
    heroSubtitle,
    leadParagraphs,
    highlights,
    trailParagraphs,
    businessStats,
    implementedIntro,
    implementedItems,
    narrativeSections,
  } = draft;

  return {
    title,
    status,
    slug,
    seoTitle,
    anchorNav,
    heroBreadcrumbs,
    heroTitle,
    heroSubtitle,
    leadParagraphs,
    highlights,
    trailParagraphs,
    businessStats,
    implementedIntro,
    implementedItems,
    narrativeSections,
  };
}

export function isNewAdminCase(draft: AdminCaseDraft): boolean {
  return draft.id.startsWith('new-');
}

export async function listAdminCases(): Promise<AdminCaseDraft[]> {
  const data = await apiFetch<AdminCaseListResponse>('/admin/cases');
  return data.items;
}

export async function getAdminCase(id: string): Promise<AdminCaseDraft> {
  return apiFetch<AdminCaseDraft>(`/admin/cases/${encodeURIComponent(id)}`);
}

export async function createAdminCase(draft: AdminCaseDraft): Promise<AdminCaseDraft> {
  return apiFetch<AdminCaseDraft>('/admin/cases', {
    method: 'POST',
    body: JSON.stringify(caseDraftToBody(draft)),
  });
}

export async function updateAdminCase(
  id: string,
  draft: AdminCaseDraft,
): Promise<AdminCaseDraft> {
  return apiFetch<AdminCaseDraft>(`/admin/cases/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(caseDraftToBody(draft)),
  });
}

export async function deleteAdminCase(id: string): Promise<void> {
  await apiFetch<void>(`/admin/cases/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function persistAdminCase(draft: AdminCaseDraft): Promise<AdminCaseDraft> {
  if (isNewAdminCase(draft)) {
    return createAdminCase(draft);
  }
  return updateAdminCase(draft.id, draft);
}
