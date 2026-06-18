import type { CaseStudy, PublishStatus as PrismaPublishStatus } from '@prisma/client';
import type {
  CaseStudyContent,
  CaseStudyDto,
  CaseStudyListItemDto,
  CreateCaseStudyBody,
  PublishStatus,
} from '../types/case.js';

const EMPTY_CONTENT: CaseStudyContent = {
  anchorNav: [],
  heroBreadcrumbs: ['Главная', 'Кейсы'],
  heroTitle: '',
  leadParagraphs: [],
  highlights: [],
  trailParagraphs: [],
  businessStats: [],
  implementedItems: [],
  narrativeSections: [],
};

function toPublishStatus(status: PrismaPublishStatus): PublishStatus {
  return status === 'published' ? 'published' : 'draft';
}

function formatUpdatedAt(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseContent(raw: unknown): CaseStudyContent {
  if (!raw || typeof raw !== 'object') {
    return { ...EMPTY_CONTENT };
  }

  const data = raw as Partial<CaseStudyContent>;
  return {
    anchorNav: Array.isArray(data.anchorNav) ? data.anchorNav : [],
    heroBreadcrumbs: Array.isArray(data.heroBreadcrumbs) ? data.heroBreadcrumbs : [],
    heroTitle: typeof data.heroTitle === 'string' ? data.heroTitle : '',
    heroSubtitle: typeof data.heroSubtitle === 'string' ? data.heroSubtitle : undefined,
    leadParagraphs: Array.isArray(data.leadParagraphs) ? data.leadParagraphs : [],
    highlights: Array.isArray(data.highlights) ? data.highlights : [],
    trailParagraphs: Array.isArray(data.trailParagraphs) ? data.trailParagraphs : [],
    businessStats: Array.isArray(data.businessStats) ? data.businessStats : [],
    implementedIntro: typeof data.implementedIntro === 'string' ? data.implementedIntro : undefined,
    implementedItems: Array.isArray(data.implementedItems) ? data.implementedItems : [],
    narrativeSections: Array.isArray(data.narrativeSections) ? data.narrativeSections : [],
  };
}

export function toCaseStudyDto(record: CaseStudy): CaseStudyDto {
  const content = parseContent(record.content);

  return {
    id: record.id,
    kind: 'case',
    title: record.title,
    status: toPublishStatus(record.status),
    updatedAt: formatUpdatedAt(record.updatedAt),
    slug: record.slug,
    seoTitle: record.seoTitle,
    ...content,
  };
}

export function toCaseStudyListItemDto(record: CaseStudy): CaseStudyListItemDto {
  return {
    id: record.id,
    kind: 'case',
    title: record.title,
    status: toPublishStatus(record.status),
    updatedAt: formatUpdatedAt(record.updatedAt),
    slug: record.slug,
  };
}

export function buildCaseContentFromBody(body: CreateCaseStudyBody): CaseStudyContent {
  return {
    anchorNav: body.anchorNav ?? [],
    heroBreadcrumbs: body.heroBreadcrumbs ?? ['Главная', 'Кейсы'],
    heroTitle: body.heroTitle ?? '',
    heroSubtitle: body.heroSubtitle,
    leadParagraphs: body.leadParagraphs ?? [],
    highlights: body.highlights ?? [],
    trailParagraphs: body.trailParagraphs ?? [],
    businessStats: body.businessStats ?? [],
    implementedIntro: body.implementedIntro,
    implementedItems: body.implementedItems ?? [],
    narrativeSections: body.narrativeSections ?? [],
  };
}

export function mergeCaseContent(
  existing: CaseStudyContent,
  body: Partial<CreateCaseStudyBody>,
): CaseStudyContent {
  return {
    anchorNav: body.anchorNav ?? existing.anchorNav,
    heroBreadcrumbs: body.heroBreadcrumbs ?? existing.heroBreadcrumbs,
    heroTitle: body.heroTitle ?? existing.heroTitle,
    heroSubtitle: body.heroSubtitle !== undefined ? body.heroSubtitle : existing.heroSubtitle,
    leadParagraphs: body.leadParagraphs ?? existing.leadParagraphs,
    highlights: body.highlights ?? existing.highlights,
    trailParagraphs: body.trailParagraphs ?? existing.trailParagraphs,
    businessStats: body.businessStats ?? existing.businessStats,
    implementedIntro:
      body.implementedIntro !== undefined ? body.implementedIntro : existing.implementedIntro,
    implementedItems: body.implementedItems ?? existing.implementedItems,
    narrativeSections: body.narrativeSections ?? existing.narrativeSections,
  };
}

export function parseStoredContent(record: CaseStudy): CaseStudyContent {
  return parseContent(record.content);
}
