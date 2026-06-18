import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { EventItem } from '@prisma/client';
import {
  buildEventContentFromBody,
  mergeEventContent,
  toEventItemDto,
  toEventItemListItemDto,
} from './event-dto.js';

const baseRecord: EventItem = {
  id: 'event-1',
  slug: 'agrotech',
  title: 'AgroTech — стенд DAMIAT',
  status: 'published',
  seoTitle: 'AgroTech SEO',
  content: {
    anchorNav: [{ id: 'event-body', label: 'Описание' }],
    format: 'offline',
    date: '2026-03-14',
    eventTitle: 'AgroTech — стенд DAMIAT, демонстрация КГС',
    location: 'Москва',
    href: '#events-agrotech',
    paragraphs: ['Описание мероприятия.'],
  },
  createdAt: new Date('2026-06-12T12:00:00.000Z'),
  updatedAt: new Date('2026-06-12T15:30:00.000Z'),
};

describe('toEventItemDto', () => {
  it('maps DB record to admin API shape', () => {
    const dto = toEventItemDto(baseRecord);

    assert.equal(dto.id, 'event-1');
    assert.equal(dto.kind, 'event');
    assert.equal(dto.slug, 'agrotech');
    assert.equal(dto.status, 'published');
    assert.equal(dto.updatedAt, '2026-06-12');
    assert.equal(dto.format, 'offline');
    assert.equal(dto.date, '2026-03-14');
    assert.equal(dto.eventTitle, 'AgroTech — стенд DAMIAT, демонстрация КГС');
    assert.deepEqual(dto.paragraphs, ['Описание мероприятия.']);
  });
});

describe('toEventItemListItemDto', () => {
  it('maps list item without content body', () => {
    const item = toEventItemListItemDto(baseRecord);
    assert.deepEqual(item, {
      id: 'event-1',
      kind: 'event',
      title: 'AgroTech — стенд DAMIAT',
      status: 'published',
      updatedAt: '2026-06-12',
      slug: 'agrotech',
    });
  });
});

describe('buildEventContentFromBody', () => {
  it('applies defaults for missing fields', () => {
    const content = buildEventContentFromBody({
      title: 'Вебинар',
      slug: 'webinar',
    });

    assert.equal(content.format, 'offline');
    assert.equal(content.eventTitle, 'Вебинар');
    assert.deepEqual(content.paragraphs, []);
    assert.deepEqual(content.anchorNav, [{ id: 'event-body', label: 'Описание' }]);
  });
});

describe('mergeEventContent', () => {
  it('keeps existing fields when patch omits them', () => {
    const existing = buildEventContentFromBody({
      title: 't',
      slug: 'slug',
      format: 'online',
      date: '2026-01-01',
    });
    const merged = mergeEventContent(existing, { format: 'hybrid' });

    assert.equal(merged.format, 'hybrid');
    assert.equal(merged.date, '2026-01-01');
  });
});
