/**
 * Pure event content mapping — no React (safe for node:test).
 */
import type { AdminEventDraft } from './AdminContentEditorBlock/AdminContentEditor.types';
import type { EventItem } from './EventsBlock/EventsBlock';

export type PublishedEvent = AdminEventDraft;

export function mapPublishedEventToItem(event: PublishedEvent): EventItem {
  return {
    id: event.slug,
    format: event.format,
    date: event.date,
    title: event.eventTitle || event.title,
    location: event.location,
    href: event.href,
  };
}

export function mapPublishedEventsToItems(events: PublishedEvent[]): EventItem[] {
  return events.map(mapPublishedEventToItem);
}

export function buildEventsBlockPropsFromPublished(
  events: PublishedEvent[],
  options: {
    title?: string;
    subtitle?: string;
    titleScale?: 'display' | 'section' | 'compact';
    variant?: 'featured' | 'list';
  } = {},
) {
  return {
    title: options.title ?? 'Мероприятия',
    subtitle: options.subtitle,
    titleScale: options.titleScale ?? 'compact',
    variant: options.variant ?? 'featured',
    events: mapPublishedEventsToItems(events),
  };
}
