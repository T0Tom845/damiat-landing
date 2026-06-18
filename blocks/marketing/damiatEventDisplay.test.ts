import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AdminEventDraft } from './AdminContentEditorBlock/AdminContentEditor.types';
import {
  buildEventsBlockPropsFromPublished,
  mapPublishedEventToItem,
} from './damiatEventContent.js';

const sampleEvent: AdminEventDraft = {
  id: 'db-id',
  kind: 'event',
  title: 'AgroTech — стенд DAMIAT',
  status: 'published',
  updatedAt: '2026-06-12',
  slug: 'agrotech',
  seoTitle: 'AgroTech SEO',
  anchorNav: [{ id: 'event-body', label: 'Описание' }],
  format: 'offline',
  date: '2026-03-14',
  eventTitle: 'AgroTech — стенд DAMIAT, демонстрация КГС',
  location: 'Москва',
  href: '#events-agrotech',
  paragraphs: ['Описание мероприятия.'],
};

describe('damiatEventContent', () => {
  it('maps published event to EventsBlock item', () => {
    const item = mapPublishedEventToItem(sampleEvent);

    assert.equal(item.id, 'agrotech');
    assert.equal(item.format, 'offline');
    assert.equal(item.date, '2026-03-14');
    assert.equal(item.title, 'AgroTech — стенд DAMIAT, демонстрация КГС');
    assert.equal(item.location, 'Москва');
    assert.equal(item.href, '#events-agrotech');
  });

  it('builds EventsBlock props with defaults', () => {
    const props = buildEventsBlockPropsFromPublished([sampleEvent], {
      subtitle: 'Выставки и вебинары',
    });

    assert.equal(props.title, 'Мероприятия');
    assert.equal(props.subtitle, 'Выставки и вебинары');
    assert.equal(props.variant, 'featured');
    assert.equal(props.events.length, 1);
    assert.equal(props.events[0]?.title, sampleEvent.eventTitle);
  });
});
