/**
 * Pure case content mapping — no static image imports (safe for node:test).
 */
import type { AdminCaseDraft } from './AdminContentEditorBlock/AdminContentEditor.types';
import type { CaseStudyIntroBlockProps } from './CaseStudyIntroBlock';
import type { CaseStudyInlineStatsBlockProps } from './CaseStudyInlineStatsBlock';
import type { CaseStudyImplementedBlockProps } from './CaseStudyImplementedBlock';
import type { CaseStudySectionsBlockProps } from './CaseStudySectionsBlock';
import type { CaseStudyAnchorNavProps } from './CaseStudyAnchorNav';
import type { HeroBlockProps } from './HeroBlock';
import type { NavbarBlockProps } from './NavbarBlock';
import type { SolutionsBlockProps, SolutionItem } from './SolutionsBlock';
import type { ContactHeroBlockProps } from './ContactHeroBlock';
import type { FooterBlockProps } from './FooterBlock';
import type { DamiatCaseDetailPageProps } from './DamiatCaseDetailPage/DamiatCaseDetailPage';
import type { CaseStudyItem } from './DamiatCaseStudiesBlock/DamiatCaseStudiesBlock.types';

export type PublishedCaseStudy = AdminCaseDraft;

export interface DamiatCaseRouteOptions {
  homeHref?: string;
  casesHref?: string;
  caseHref?: (slug: string) => string;
}

const DEFAULT_HOME_HREF = '/';
const DEFAULT_CASES_HREF = '/#case';

export function caseStudyPath(slug: string, options?: DamiatCaseRouteOptions): string {
  const build = options?.caseHref ?? ((value: string) => `/cases/${value}`);
  return build(slug);
}

function findAnchorSectionId(
  anchorNav: PublishedCaseStudy['anchorNav'],
  pattern: RegExp,
  fallback: string,
): string {
  const match = anchorNav.find((item) => pattern.test(item.label));
  return match?.id ?? fallback;
}

export function buildCaseStudyCardMeta(caseStudy: PublishedCaseStudy): string {
  const year = caseStudy.updatedAt.slice(0, 4);
  const region = caseStudy.highlights.find((item) => /регион/i.test(item.label))?.value;
  const volume = caseStudy.highlights.find((item) => /объём/i.test(item.label))?.value;

  if (region && volume) {
    return `${region}, ${year} · ${volume}`;
  }

  const values = caseStudy.highlights.map((item) => item.value).filter(Boolean);
  if (values.length > 0) {
    return values.join(' · ');
  }

  return caseStudy.heroSubtitle ?? caseStudy.heroTitle;
}

export function mapCaseStudyItemToSolutionItem(
  caseItem: CaseStudyItem,
  options?: DamiatCaseRouteOptions,
): SolutionItem {
  const metaParts = caseItem.meta.split(' · ');
  const regionDate = metaParts[0] ?? caseItem.meta;
  const yearMatch = regionDate.match(/\d{4}/);
  const volumeLine = metaParts[1] ?? caseItem.meta;
  const savedMass = caseItem.stats[2];
  const effect = caseItem.stats[3];

  return {
    id: caseItem.id,
    category: 'Агро',
    title: `Контролируемая газовая среда — ${volumeLine}`,
    description: savedMass ? `${savedMass.value} ${savedMass.label}` : volumeLine,
    highlights: effect ? [`${effect.value} ${effect.label}`] : undefined,
    client: caseItem.title,
    date: yearMatch?.[0] ?? '',
    href: caseItem.href ?? caseStudyPath(caseItem.id ?? caseItem.title, options),
    imageSrc: caseItem.imageSrc,
    imageAlt: caseItem.imageAlt,
  };
}

export interface BuildCaseDetailPageOptions extends DamiatCaseRouteOptions {
  navbar: NavbarBlockProps;
  contactHero: ContactHeroBlockProps;
  footer: FooterBlockProps;
  heroBackgroundImage?: string;
  closingBackgroundImage?: string;
  relatedCards?: CaseStudyItem[];
}

export function buildCaseDetailPageProps(
  caseStudy: PublishedCaseStudy,
  options: BuildCaseDetailPageOptions,
): DamiatCaseDetailPageProps {
  const homeHref = options.homeHref ?? DEFAULT_HOME_HREF;
  const casesHref = options.casesHref ?? DEFAULT_CASES_HREF;

  const hero: HeroBlockProps = {
    variant: 'page',
    appearance: 'brand',
    breadcrumbs: [
      { label: 'Главная', href: homeHref },
      { label: 'Кейсы', href: casesHref },
      { label: caseStudy.title },
    ],
    title: caseStudy.heroTitle,
    subtitle: caseStudy.heroSubtitle,
  };

  const intro: CaseStudyIntroBlockProps = {
    leadParagraphs: caseStudy.leadParagraphs,
    highlights: caseStudy.highlights,
    trailParagraphs: caseStudy.trailParagraphs,
  };

  const anchorNav: Pick<CaseStudyAnchorNavProps, 'items'> = {
    items: caseStudy.anchorNav,
  };

  const businessResults: CaseStudyInlineStatsBlockProps = {
    sectionId: findAnchorSectionId(caseStudy.anchorNav, /бизнес/i, 'case-business-results'),
    title: 'Бизнес-результаты',
    stats: caseStudy.businessStats,
  };

  const implemented: CaseStudyImplementedBlockProps = {
    sectionId: findAnchorSectionId(caseStudy.anchorNav, /реализован/i, 'case-implemented'),
    title: 'Что было реализовано?',
    intro: caseStudy.implementedIntro,
    items: caseStudy.implementedItems,
  };

  const narrative: CaseStudySectionsBlockProps = {
    sections: caseStudy.narrativeSections.map((section) => ({
      id: section.id,
      title: section.title,
      paragraphs: section.paragraphs,
      bullets: section.bullets,
      quote:
        section.quoteText
          ? {
              text: section.quoteText,
              attribution: section.quoteAttribution ?? '',
            }
          : undefined,
    })),
  };

  const relatedProjects: Extract<SolutionsBlockProps, { variant: 'grid' }> = {
    variant: 'grid',
    title: 'Реализованные проекты',
    solutions: (options.relatedCards ?? []).map((item) =>
      mapCaseStudyItemToSolutionItem(item, options),
    ),
    viewAll: { label: 'Все истории', href: casesHref },
  };

  return {
    navbar: options.navbar,
    hero,
    intro,
    anchorNav,
    businessResults,
    implemented,
    narrative,
    relatedProjects,
    contactHero: options.contactHero,
    footer: options.footer,
    heroBackgroundImage: options.heroBackgroundImage,
    closingBackgroundImage: options.closingBackgroundImage,
  };
}
