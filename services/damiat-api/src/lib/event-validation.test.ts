import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  isEventFormat,
  validateCreateEventBody,
  validateUpdateEventBody,
} from './event-validation.js';

describe('isEventFormat', () => {
  it('recognizes online, offline and hybrid', () => {
    assert.equal(isEventFormat('online'), true);
    assert.equal(isEventFormat('offline'), true);
    assert.equal(isEventFormat('hybrid'), true);
    assert.equal(isEventFormat('in-person'), false);
  });
});

describe('validateCreateEventBody', () => {
  it('requires title and slug', () => {
    const missingTitle = validateCreateEventBody({ slug: 'valid-slug' });
    assert.equal(missingTitle.ok, false);

    const missingSlug = validateCreateEventBody({ title: 'Мероприятие' });
    assert.equal(missingSlug.ok, false);
  });

  it('returns normalized create payload', () => {
    const result = validateCreateEventBody({
      title: 'AgroTech',
      slug: 'AgroTech-2026',
      status: 'published',
      format: 'offline',
      date: '2026-03-14',
      eventTitle: 'AgroTech — стенд DAMIAT',
      location: 'Москва',
    });

    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.slug, 'agrotech-2026');
      assert.equal(result.data.title, 'AgroTech');
      assert.equal(result.data.status, 'published');
      assert.equal(result.data.format, 'offline');
      assert.equal(result.data.seoTitle, 'AgroTech');
    }
  });

  it('rejects invalid format', () => {
    const result = validateCreateEventBody({
      title: 'Test',
      slug: 'test',
      format: 'invalid',
    });
    assert.equal(result.ok, false);
  });
});

describe('validateUpdateEventBody', () => {
  it('allows partial updates', () => {
    const result = validateUpdateEventBody({ location: 'Санкт-Петербург' });
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.deepEqual(result.data, { location: 'Санкт-Петербург' });
    }
  });

  it('rejects empty title', () => {
    const result = validateUpdateEventBody({ title: '   ' });
    assert.equal(result.ok, false);
  });
});
