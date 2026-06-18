export type PublishStatus = 'draft' | 'published';

export type EventFormat = 'online' | 'offline' | 'hybrid';

export interface EventAnchorItem {
  id: string;
  label: string;
}

/** Event body stored in `event_item.content` (JSON column). */
export interface EventItemContent {
  anchorNav: EventAnchorItem[];
  format: EventFormat;
  date: string;
  eventTitle: string;
  location?: string;
  href?: string;
  paragraphs: string[];
}

/** API shape aligned with frontend `AdminEventDraft`. */
export interface EventItemDto {
  id: string;
  kind: 'event';
  title: string;
  status: PublishStatus;
  updatedAt: string;
  slug: string;
  seoTitle: string;
  anchorNav: EventAnchorItem[];
  format: EventFormat;
  date: string;
  eventTitle: string;
  location?: string;
  href?: string;
  paragraphs: string[];
}

export interface EventItemListItemDto {
  id: string;
  kind: 'event';
  title: string;
  status: PublishStatus;
  updatedAt: string;
  slug: string;
}

export interface CreateEventItemBody {
  title: string;
  slug: string;
  status?: PublishStatus;
  seoTitle?: string;
  anchorNav?: EventAnchorItem[];
  format?: EventFormat;
  date?: string;
  eventTitle?: string;
  location?: string;
  href?: string;
  paragraphs?: string[];
}

export type UpdateEventItemBody = Partial<CreateEventItemBody>;
