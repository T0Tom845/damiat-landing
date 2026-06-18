export type AdminContentKind = 'case' | 'event';

export type AdminPublishStatus = 'draft' | 'published';

export type AdminEditorSectionId =
  | 'general'
  | 'navigation'
  | 'hero'
  | 'intro'
  | 'stats'
  | 'implemented'
  | 'sections'
  | 'event-card'
  | 'event-body'
  | 'publish';

export interface AdminAnchorItem {
  id: string;
  label: string;
}

export interface AdminHighlightPair {
  label: string;
  value: string;
}

export interface AdminStatPair {
  value: string;
  label: string;
}

export interface AdminNarrativeSection {
  id?: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  quoteText?: string;
  quoteAttribution?: string;
}

export interface AdminContentDraftBase {
  id: string;
  kind: AdminContentKind;
  title: string;
  status: AdminPublishStatus;
  updatedAt: string;
  slug: string;
  seoTitle: string;
  anchorNav: AdminAnchorItem[];
}

export interface AdminCaseDraft extends AdminContentDraftBase {
  kind: 'case';
  heroBreadcrumbs: string[];
  heroTitle: string;
  heroSubtitle?: string;
  leadParagraphs: string[];
  highlights: AdminHighlightPair[];
  trailParagraphs: string[];
  businessStats: AdminStatPair[];
  implementedIntro?: string;
  implementedItems: string[];
  narrativeSections: AdminNarrativeSection[];
}

export interface AdminEventDraft extends AdminContentDraftBase {
  kind: 'event';
  format: 'online' | 'offline' | 'hybrid';
  date: string;
  eventTitle: string;
  location?: string;
  href?: string;
  paragraphs: string[];
}

export type AdminContentDraft = AdminCaseDraft | AdminEventDraft;

/** Fills missing case fields so editor sections never crash on partial API list rows. */
export function normalizeCaseDraft(draft: AdminCaseDraft): AdminCaseDraft {
  return {
    ...draft,
    kind: 'case',
    anchorNav: Array.isArray(draft.anchorNav) ? draft.anchorNav : [],
    heroBreadcrumbs: Array.isArray(draft.heroBreadcrumbs)
      ? draft.heroBreadcrumbs
      : ['Главная', 'Кейсы'],
    heroTitle: draft.heroTitle ?? '',
    leadParagraphs: Array.isArray(draft.leadParagraphs) ? draft.leadParagraphs : [],
    highlights: Array.isArray(draft.highlights) ? draft.highlights : [],
    trailParagraphs: Array.isArray(draft.trailParagraphs) ? draft.trailParagraphs : [],
    businessStats: Array.isArray(draft.businessStats) ? draft.businessStats : [],
    implementedItems: Array.isArray(draft.implementedItems) ? draft.implementedItems : [],
    narrativeSections: Array.isArray(draft.narrativeSections) ? draft.narrativeSections : [],
  };
}

export function normalizeContentDraft(draft: AdminContentDraft): AdminContentDraft {
  if (draft.kind === 'case') {
    return normalizeCaseDraft(draft);
  }
  return {
    ...draft,
    anchorNav: Array.isArray(draft.anchorNav) ? draft.anchorNav : [],
    paragraphs: Array.isArray(draft.paragraphs) ? draft.paragraphs : [],
  };
}

export interface AdminUserRecord {
  id: string;
  organization: string;
  email: string;
  role: string;
  passwordStatus: 'active' | 'pending' | 'expired';
  lastLogin?: string;
}

export interface AdminPartnerRecord {
  id: string;
  name: string;
  imageSrc?: string;
  href?: string;
}
