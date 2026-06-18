import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AdminCaseDraft } from './AdminContentEditorBlock/AdminContentEditor.types';
import { buildCaseDetailPageProps, buildCaseStudyCardMeta } from './damiatCaseContent.js';

const sampleCase: AdminCaseDraft = {
  id: 'db-id',
  kind: 'case',
  title: 'ООО «Агро холдинг»',
  status: 'published',
  updatedAt: '2026-06-12',
  slug: 'agro-holding',
  seoTitle: 'SEO',
  anchorNav: [
    { id: 'case-business-results', label: 'Бизнес-результаты' },
    { id: 'case-implemented', label: 'Что было реализовано?' },
  ],
  heroBreadcrumbs: ['Главная', 'Кейсы'],
  heroTitle: 'Контролируемая газовая среда для 15 000 т картофеля',
  leadParagraphs: ['Lead paragraph'],
  highlights: [
    { label: 'Регион', value: 'Краснодарский край' },
    { label: 'Объём хранения', value: '15 000 т картофеля' },
  ],
  trailParagraphs: [],
  businessStats: [
    { value: '4–6,5%', label: 'потери с КГС' },
    { value: '38,25 млн ₽', label: 'эффект' },
  ],
  implementedIntro: 'Внедрено:',
  implementedItems: ['Мониторинг CO₂'],
  narrativeSections: [
    {
      id: 'case-why',
      title: 'Зачем?',
      paragraphs: ['Причина'],
      quoteText: 'Цитата',
      quoteAttribution: 'Директор',
    },
  ],
};

describe('damiatCaseContent', () => {
  it('builds card meta from highlights and year', () => {
    assert.equal(
      buildCaseStudyCardMeta(sampleCase),
      'Краснодарский край, 2026 · 15 000 т картофеля',
    );
  });

  it('builds detail page props with narrative quote', () => {
    const props = buildCaseDetailPageProps(sampleCase, {
      navbar: { logo: { label: 'DAMIAT' } },
      contactHero: { title: 'Contact' },
      footer: { brand: { name: 'DAMIAT' } },
      relatedCards: [],
    });

    assert.equal(props.hero.title, sampleCase.heroTitle);
    assert.equal(props.narrative.sections[0]?.quote?.text, 'Цитата');
    assert.equal(props.businessResults.sectionId, 'case-business-results');
    assert.equal(props.relatedProjects.solutions.length, 0);
  });
});
