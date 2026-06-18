import type { PublishedPartner } from '../../../../blocks/marketing/damiatPartnerDisplay';
import { apiFetch } from './http';

export type { PublishedPartner } from '../../../../blocks/marketing/damiatPartnerDisplay';
export { mapPublishedPartnersToItems } from '../../../../blocks/marketing/damiatPartnerDisplay';

interface PublishedPartnerListResponse {
  items: PublishedPartner[];
}

export async function listPublishedPartners(): Promise<PublishedPartner[]> {
  const data = await apiFetch<PublishedPartnerListResponse>('/partners');
  return data.items;
}
