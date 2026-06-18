import type { CreateEventItemBody, EventFormat } from '../types/event.js';
import { isPublishStatus, isValidSlug, normalizeSlug } from './case-validation.js';

export function isEventFormat(value: unknown): value is EventFormat {
  return value === 'online' || value === 'offline' || value === 'hybrid';
}

export function validateCreateEventBody(body: unknown): {
  ok: true;
  data: CreateEventItemBody;
} | {
  ok: false;
  message: string;
} {
  if (!body || typeof body !== 'object') {
    return { ok: false, message: 'Ожидается JSON-объект' };
  }

  const input = body as Record<string, unknown>;
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const slug = typeof input.slug === 'string' ? normalizeSlug(input.slug) : '';

  if (!title) {
    return { ok: false, message: 'Поле title обязательно' };
  }

  if (!slug) {
    return { ok: false, message: 'Поле slug обязательно' };
  }

  if (!isValidSlug(slug)) {
    return {
      ok: false,
      message: 'slug: только латиница, цифры и дефис (например agrotech-2026)',
    };
  }

  if (input.status !== undefined && !isPublishStatus(input.status)) {
    return { ok: false, message: 'status: draft или published' };
  }

  if (input.format !== undefined && !isEventFormat(input.format)) {
    return { ok: false, message: 'format: online, offline или hybrid' };
  }

  const seoTitle =
    typeof input.seoTitle === 'string' ? input.seoTitle.trim() : title;

  return {
    ok: true,
    data: {
      title,
      slug,
      status: input.status as CreateEventItemBody['status'],
      seoTitle,
      anchorNav: input.anchorNav as CreateEventItemBody['anchorNav'],
      format: input.format as CreateEventItemBody['format'],
      date: typeof input.date === 'string' ? input.date : undefined,
      eventTitle: typeof input.eventTitle === 'string' ? input.eventTitle : undefined,
      location: typeof input.location === 'string' ? input.location : undefined,
      href: typeof input.href === 'string' ? input.href : undefined,
      paragraphs: input.paragraphs as CreateEventItemBody['paragraphs'],
    },
  };
}

export function validateUpdateEventBody(body: unknown): {
  ok: true;
  data: Partial<CreateEventItemBody>;
} | {
  ok: false;
  message: string;
} {
  if (!body || typeof body !== 'object') {
    return { ok: false, message: 'Ожидается JSON-объект' };
  }

  const input = body as Record<string, unknown>;
  const data: Partial<CreateEventItemBody> = {};

  if (input.title !== undefined) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      return { ok: false, message: 'title не может быть пустым' };
    }
    data.title = input.title.trim();
  }

  if (input.slug !== undefined) {
    const slug = typeof input.slug === 'string' ? normalizeSlug(input.slug) : '';
    if (!slug || !isValidSlug(slug)) {
      return {
        ok: false,
        message: 'slug: только латиница, цифры и дефис (например agrotech-2026)',
      };
    }
    data.slug = slug;
  }

  if (input.status !== undefined) {
    if (!isPublishStatus(input.status)) {
      return { ok: false, message: 'status: draft или published' };
    }
    data.status = input.status;
  }

  if (input.seoTitle !== undefined) {
    if (typeof input.seoTitle !== 'string') {
      return { ok: false, message: 'seoTitle должен быть строкой' };
    }
    data.seoTitle = input.seoTitle.trim();
  }

  if (input.format !== undefined) {
    if (!isEventFormat(input.format)) {
      return { ok: false, message: 'format: online, offline или hybrid' };
    }
    data.format = input.format;
  }

  if (input.anchorNav !== undefined) {
    data.anchorNav = input.anchorNav as CreateEventItemBody['anchorNav'];
  }
  if (input.date !== undefined) {
    data.date = typeof input.date === 'string' ? input.date : '';
  }
  if (input.eventTitle !== undefined) {
    data.eventTitle = typeof input.eventTitle === 'string' ? input.eventTitle : '';
  }
  if (input.location !== undefined) {
    data.location = typeof input.location === 'string' ? input.location : undefined;
  }
  if (input.href !== undefined) {
    data.href = typeof input.href === 'string' ? input.href : undefined;
  }
  if (input.paragraphs !== undefined) {
    data.paragraphs = input.paragraphs as CreateEventItemBody['paragraphs'];
  }

  return { ok: true, data };
}
