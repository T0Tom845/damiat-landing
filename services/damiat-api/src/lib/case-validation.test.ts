import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  isPublishStatus,
  isValidSlug,
  normalizeSlug,
  validateCreateCaseBody,
  validateUpdateCaseBody,
} from './case-validation.js';

describe('case slug validation', () => {
  it('normalizes slug to lowercase', () => {
    assert.equal(normalizeSlug(' Agro-Holding '), 'agro-holding');
  });

  it('accepts valid slugs', () => {
    assert.equal(isValidSlug('agro-holding'), true);
    assert.equal(isValidSlug('case-2025'), true);
  });

  it('rejects invalid slugs', () => {
    assert.equal(isValidSlug('Agro Holding'), false);
    assert.equal(isValidSlug('агро'), false);
    assert.equal(isValidSlug('-bad'), false);
  });
});

describe('isPublishStatus', () => {
  it('recognizes draft and published', () => {
    assert.equal(isPublishStatus('draft'), true);
    assert.equal(isPublishStatus('published'), true);
    assert.equal(isPublishStatus('archived'), false);
  });
});

describe('validateCreateCaseBody', () => {
  it('requires title and slug', () => {
    const missingTitle = validateCreateCaseBody({ slug: 'valid-slug' });
    assert.equal(missingTitle.ok, false);
    if (!missingTitle.ok) {
      assert.match(missingTitle.message, /title/i);
    }

    const missingSlug = validateCreateCaseBody({ title: 'Кейс' });
    assert.equal(missingSlug.ok, false);
  });

  it('returns normalized create payload', () => {
    const result = validateCreateCaseBody({
      title: 'ООО «Агро холдинг»',
      slug: 'Agro-Holding',
      status: 'published',
      heroTitle: 'Hero',
    });

    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.slug, 'agro-holding');
      assert.equal(result.data.title, 'ООО «Агро холдинг»');
      assert.equal(result.data.status, 'published');
      assert.equal(result.data.heroTitle, 'Hero');
      assert.equal(result.data.seoTitle, 'ООО «Агро холдинг»');
    }
  });
});

describe('validateUpdateCaseBody', () => {
  it('allows partial updates', () => {
    const result = validateUpdateCaseBody({ title: 'Новое название' });
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.deepEqual(result.data, { title: 'Новое название' });
    }
  });

  it('rejects empty title', () => {
    const result = validateUpdateCaseBody({ title: '   ' });
    assert.equal(result.ok, false);
  });
});
