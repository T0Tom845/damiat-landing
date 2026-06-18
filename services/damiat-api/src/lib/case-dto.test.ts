import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CaseStudy } from '@prisma/client';
import {
  buildCaseContentFromBody,
  mergeCaseContent,
  toCaseStudyDto,
  toCaseStudyListItemDto,
} from './case-dto.js';

const baseRecord: CaseStudy = {
  id: 'case-1',
  slug: 'agro-holding',
  title: 'ООО «Агро холдинг»',
  status: 'published',
  seoTitle: 'SEO title',
  content: {
    anchorNav: [{ id: 'nav-1', label: 'Раздел' }],
    heroBreadcrumbs: ['Главная', 'Кейсы'],
    heroTitle: 'Hero title',
    leadParagraphs: ['Lead'],
    highlights: [{ label: 'Объём', value: '15 000 т' }],
    trailParagraphs: [],
    businessStats: [{ value: '10%', label: 'эффект' }],
    implementedItems: ['Мониторинг'],
    narrativeSections: [{ title: 'Раздел', paragraphs: ['Текст'] }],
  },
  createdAt: new Date('2026-06-12T12:00:00.000Z'),
  updatedAt: new Date('2026-06-12T15:30:00.000Z'),
};

describe('toCaseStudyDto', () => {
  it('maps DB record to admin API shape', () => {
    const dto = toCaseStudyDto(baseRecord);

    assert.equal(dto.id, 'case-1');
    assert.equal(dto.kind, 'case');
    assert.equal(dto.slug, 'agro-holding');
    assert.equal(dto.status, 'published');
    assert.equal(dto.updatedAt, '2026-06-12');
    assert.equal(dto.heroTitle, 'Hero title');
    assert.deepEqual(dto.highlights, [{ label: 'Объём', value: '15 000 т' }]);
  });
});

describe('toCaseStudyListItemDto', () => {
  it('maps list item without content body', () => {
    const item = toCaseStudyListItemDto(baseRecord);
    assert.deepEqual(item, {
      id: 'case-1',
      kind: 'case',
      title: 'ООО «Агро холдинг»',
      status: 'published',
      updatedAt: '2026-06-12',
      slug: 'agro-holding',
    });
  });
});

describe('buildCaseContentFromBody', () => {
  it('applies defaults for missing fields', () => {
    const content = buildCaseContentFromBody({
      title: 't',
      slug: 'slug',
      heroTitle: 'Hero',
    });

    assert.deepEqual(content.heroBreadcrumbs, ['Главная', 'Кейсы']);
    assert.deepEqual(content.leadParagraphs, []);
    assert.deepEqual(content.implementedItems, []);
  });
});

describe('mergeCaseContent', () => {
  it('keeps existing fields when patch omits them', () => {
    const existing = buildCaseContentFromBody({ title: 't', slug: 'slug', heroTitle: 'Old' });
    const merged = mergeCaseContent(existing, { heroTitle: 'New' });

    assert.equal(merged.heroTitle, 'New');
    assert.deepEqual(merged.heroBreadcrumbs, existing.heroBreadcrumbs);
  });
});
