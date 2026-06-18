import type { PublishedCaseStudy } from '../../../../blocks/marketing/damiatCaseDisplay';
import { apiFetch } from './http';

interface PublishedCaseListResponse {
  items: PublishedCaseStudy[];
}

export async function listPublishedCases(): Promise<PublishedCaseStudy[]> {
  const data = await apiFetch<PublishedCaseListResponse>('/cases');
  return data.items;
}

export async function getPublishedCase(slug: string): Promise<PublishedCaseStudy> {
  return apiFetch<PublishedCaseStudy>(`/cases/${encodeURIComponent(slug)}`);
}
