export type PublishStatus = 'draft' | 'published';

export interface CaseAnchorItem {
  id: string;
  label: string;
}

export interface CaseHighlightPair {
  label: string;
  value: string;
}

export interface CaseStatPair {
  value: string;
  label: string;
}

export interface CaseNarrativeSection {
  id?: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  quoteText?: string;
  quoteAttribution?: string;
}

/** Case body stored in `case_study.content` (JSON column). */
export interface CaseStudyContent {
  anchorNav: CaseAnchorItem[];
  heroBreadcrumbs: string[];
  heroTitle: string;
  heroSubtitle?: string;
  leadParagraphs: string[];
  highlights: CaseHighlightPair[];
  trailParagraphs: string[];
  businessStats: CaseStatPair[];
  implementedIntro?: string;
  implementedItems: string[];
  narrativeSections: CaseNarrativeSection[];
}

/** API shape aligned with frontend `AdminCaseDraft`. */
export interface CaseStudyDto {
  id: string;
  kind: 'case';
  title: string;
  status: PublishStatus;
  updatedAt: string;
  slug: string;
  seoTitle: string;
  anchorNav: CaseAnchorItem[];
  heroBreadcrumbs: string[];
  heroTitle: string;
  heroSubtitle?: string;
  leadParagraphs: string[];
  highlights: CaseHighlightPair[];
  trailParagraphs: string[];
  businessStats: CaseStatPair[];
  implementedIntro?: string;
  implementedItems: string[];
  narrativeSections: CaseNarrativeSection[];
}

export interface CaseStudyListItemDto {
  id: string;
  kind: 'case';
  title: string;
  status: PublishStatus;
  updatedAt: string;
  slug: string;
}

export interface CreateCaseStudyBody {
  title: string;
  slug: string;
  status?: PublishStatus;
  seoTitle?: string;
  anchorNav?: CaseAnchorItem[];
  heroBreadcrumbs?: string[];
  heroTitle?: string;
  heroSubtitle?: string;
  leadParagraphs?: string[];
  highlights?: CaseHighlightPair[];
  trailParagraphs?: string[];
  businessStats?: CaseStatPair[];
  implementedIntro?: string;
  implementedItems?: string[];
  narrativeSections?: CaseNarrativeSection[];
}

export type UpdateCaseStudyBody = Partial<CreateCaseStudyBody>;
