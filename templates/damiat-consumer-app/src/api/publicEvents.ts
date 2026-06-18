import type { PublishedEvent } from '../../../../blocks/marketing/damiatEventDisplay';
import { apiFetch } from './http';

interface PublishedEventListResponse {
  items: PublishedEvent[];
}

export async function listPublishedEvents(): Promise<PublishedEvent[]> {
  const data = await apiFetch<PublishedEventListResponse>('/events');
  return data.items;
}

export async function getPublishedEvent(slug: string): Promise<PublishedEvent> {
  return apiFetch<PublishedEvent>(`/events/${encodeURIComponent(slug)}`);
}
