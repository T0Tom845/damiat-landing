import type { EventItem, PublishStatus as PrismaPublishStatus } from '@prisma/client';
import type {
  CreateEventItemBody,
  EventFormat,
  EventItemContent,
  EventItemDto,
  EventItemListItemDto,
  PublishStatus,
} from '../types/event.js';

const EMPTY_CONTENT: EventItemContent = {
  anchorNav: [{ id: 'event-body', label: 'Описание' }],
  format: 'offline',
  date: '',
  eventTitle: '',
  paragraphs: [],
};

function toPublishStatus(status: PrismaPublishStatus): PublishStatus {
  return status === 'published' ? 'published' : 'draft';
}

function formatUpdatedAt(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isEventFormat(value: unknown): value is EventFormat {
  return value === 'online' || value === 'offline' || value === 'hybrid';
}

function parseContent(raw: unknown): EventItemContent {
  if (!raw || typeof raw !== 'object') {
    return { ...EMPTY_CONTENT };
  }

  const data = raw as Partial<EventItemContent>;
  return {
    anchorNav: Array.isArray(data.anchorNav) ? data.anchorNav : EMPTY_CONTENT.anchorNav,
    format: isEventFormat(data.format) ? data.format : 'offline',
    date: typeof data.date === 'string' ? data.date : '',
    eventTitle: typeof data.eventTitle === 'string' ? data.eventTitle : '',
    location: typeof data.location === 'string' ? data.location : undefined,
    href: typeof data.href === 'string' ? data.href : undefined,
    paragraphs: Array.isArray(data.paragraphs) ? data.paragraphs : [],
  };
}

export function toEventItemDto(record: EventItem): EventItemDto {
  const content = parseContent(record.content);

  return {
    id: record.id,
    kind: 'event',
    title: record.title,
    status: toPublishStatus(record.status),
    updatedAt: formatUpdatedAt(record.updatedAt),
    slug: record.slug,
    seoTitle: record.seoTitle,
    ...content,
  };
}

export function toEventItemListItemDto(record: EventItem): EventItemListItemDto {
  return {
    id: record.id,
    kind: 'event',
    title: record.title,
    status: toPublishStatus(record.status),
    updatedAt: formatUpdatedAt(record.updatedAt),
    slug: record.slug,
  };
}

export function buildEventContentFromBody(body: CreateEventItemBody): EventItemContent {
  return {
    anchorNav: body.anchorNav ?? [{ id: 'event-body', label: 'Описание' }],
    format: body.format ?? 'offline',
    date: body.date ?? '',
    eventTitle: body.eventTitle ?? body.title,
    location: body.location,
    href: body.href,
    paragraphs: body.paragraphs ?? [],
  };
}

export function mergeEventContent(
  existing: EventItemContent,
  body: Partial<CreateEventItemBody>,
): EventItemContent {
  return {
    anchorNav: body.anchorNav ?? existing.anchorNav,
    format: body.format ?? existing.format,
    date: body.date ?? existing.date,
    eventTitle: body.eventTitle ?? existing.eventTitle,
    location: body.location !== undefined ? body.location : existing.location,
    href: body.href !== undefined ? body.href : existing.href,
    paragraphs: body.paragraphs ?? existing.paragraphs,
  };
}

export function parseStoredEventContent(record: EventItem): EventItemContent {
  return parseContent(record.content);
}
