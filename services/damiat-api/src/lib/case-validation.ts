import type { CreateCaseStudyBody, PublishStatus } from '../types/case.js';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function normalizeSlug(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug);
}

export function isPublishStatus(value: unknown): value is PublishStatus {
  return value === 'draft' || value === 'published';
}

export function validateCreateCaseBody(body: unknown): {
  ok: true;
  data: CreateCaseStudyBody;
} | {
  ok: false;
  message: string;
} {
  if (!body || typeof body !== 'object') {
    return { ok: false, message: 'Ожидается JSON-объект' };
  }

  const input = body as Record<string, unknown>;
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const slug = typeof input.slug === 'string' ? normalizeSlug(input.slug) : '';

  if (!title) {
    return { ok: false, message: 'Поле title обязательно' };
  }

  if (!slug) {
    return { ok: false, message: 'Поле slug обязательно' };
  }

  if (!isValidSlug(slug)) {
    return {
      ok: false,
      message: 'slug: только латиница, цифры и дефис (например agro-holding)',
    };
  }

  if (input.status !== undefined && !isPublishStatus(input.status)) {
    return { ok: false, message: 'status: draft или published' };
  }

  const seoTitle =
    typeof input.seoTitle === 'string' ? input.seoTitle.trim() : title;

  return {
    ok: true,
    data: {
      title,
      slug,
      status: input.status as PublishStatus | undefined,
      seoTitle,
      anchorNav: input.anchorNav as CreateCaseStudyBody['anchorNav'],
      heroBreadcrumbs: input.heroBreadcrumbs as CreateCaseStudyBody['heroBreadcrumbs'],
      heroTitle: typeof input.heroTitle === 'string' ? input.heroTitle : undefined,
      heroSubtitle: typeof input.heroSubtitle === 'string' ? input.heroSubtitle : undefined,
      leadParagraphs: input.leadParagraphs as CreateCaseStudyBody['leadParagraphs'],
      highlights: input.highlights as CreateCaseStudyBody['highlights'],
      trailParagraphs: input.trailParagraphs as CreateCaseStudyBody['trailParagraphs'],
      businessStats: input.businessStats as CreateCaseStudyBody['businessStats'],
      implementedIntro:
        typeof input.implementedIntro === 'string' ? input.implementedIntro : undefined,
      implementedItems: input.implementedItems as CreateCaseStudyBody['implementedItems'],
      narrativeSections: input.narrativeSections as CreateCaseStudyBody['narrativeSections'],
    },
  };
}

export function validateUpdateCaseBody(body: unknown): {
  ok: true;
  data: Partial<CreateCaseStudyBody>;
} | {
  ok: false;
  message: string;
} {
  if (!body || typeof body !== 'object') {
    return { ok: false, message: 'Ожидается JSON-объект' };
  }

  const input = body as Record<string, unknown>;
  const data: Partial<CreateCaseStudyBody> = {};

  if (input.title !== undefined) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      return { ok: false, message: 'title не может быть пустым' };
    }
    data.title = input.title.trim();
  }

  if (input.slug !== undefined) {
    const slug = typeof input.slug === 'string' ? normalizeSlug(input.slug) : '';
    if (!slug || !isValidSlug(slug)) {
      return {
        ok: false,
        message: 'slug: только латиница, цифры и дефис (например agro-holding)',
      };
    }
    data.slug = slug;
  }

  if (input.status !== undefined) {
    if (!isPublishStatus(input.status)) {
      return { ok: false, message: 'status: draft или published' };
    }
    data.status = input.status;
  }

  if (input.seoTitle !== undefined) {
    if (typeof input.seoTitle !== 'string') {
      return { ok: false, message: 'seoTitle должен быть строкой' };
    }
    data.seoTitle = input.seoTitle.trim();
  }

  if (input.anchorNav !== undefined) {
    data.anchorNav = input.anchorNav as CreateCaseStudyBody['anchorNav'];
  }
  if (input.heroBreadcrumbs !== undefined) {
    data.heroBreadcrumbs = input.heroBreadcrumbs as CreateCaseStudyBody['heroBreadcrumbs'];
  }
  if (input.heroTitle !== undefined) {
    data.heroTitle = typeof input.heroTitle === 'string' ? input.heroTitle : '';
  }
  if (input.heroSubtitle !== undefined) {
    data.heroSubtitle = typeof input.heroSubtitle === 'string' ? input.heroSubtitle : undefined;
  }
  if (input.leadParagraphs !== undefined) {
    data.leadParagraphs = input.leadParagraphs as CreateCaseStudyBody['leadParagraphs'];
  }
  if (input.highlights !== undefined) {
    data.highlights = input.highlights as CreateCaseStudyBody['highlights'];
  }
  if (input.trailParagraphs !== undefined) {
    data.trailParagraphs = input.trailParagraphs as CreateCaseStudyBody['trailParagraphs'];
  }
  if (input.businessStats !== undefined) {
    data.businessStats = input.businessStats as CreateCaseStudyBody['businessStats'];
  }
  if (input.implementedIntro !== undefined) {
    data.implementedIntro =
      typeof input.implementedIntro === 'string' ? input.implementedIntro : undefined;
  }
  if (input.implementedItems !== undefined) {
    data.implementedItems = input.implementedItems as CreateCaseStudyBody['implementedItems'];
  }
  if (input.narrativeSections !== undefined) {
    data.narrativeSections = input.narrativeSections as CreateCaseStudyBody['narrativeSections'];
  }

  return { ok: true, data };
}
