/**
 * Maps published case API records to marketing block props (cards + detail page).
 */
import type { CaseStudyItem } from './DamiatCaseStudiesBlock/DamiatCaseStudiesBlock.types';
import { damiatCaseStudyImage } from './demo-assets/damiatCaseStudyImages';
import {
  buildCaseDetailPageProps as buildCaseDetailPagePropsCore,
  buildCaseStudyCardMeta,
  type BuildCaseDetailPageOptions,
  type DamiatCaseRouteOptions,
  type PublishedCaseStudy,
  mapCaseStudyItemToSolutionItem,
  caseStudyPath,
} from './damiatCaseContent';

export type { PublishedCaseStudy, DamiatCaseRouteOptions, BuildCaseDetailPageOptions };
export {
  buildCaseStudyCardMeta,
  mapCaseStudyItemToSolutionItem,
  caseStudyPath,
};

export function mapPublishedCaseToCardItem(
  caseStudy: PublishedCaseStudy,
  options?: DamiatCaseRouteOptions,
): CaseStudyItem {
  const images =
    damiatCaseStudyImage(caseStudy.slug) ??
    damiatCaseStudyImage('agro-holding') ?? {
      imageSrc: '',
      imageAlt: caseStudy.title,
    };

  return {
    id: caseStudy.slug,
    title: caseStudy.title,
    meta: buildCaseStudyCardMeta(caseStudy),
    href: caseStudyPath(caseStudy.slug, options),
    imageSrc: images.imageSrc,
    imageAlt: images.imageAlt,
    imageObjectPosition: images.imageObjectPosition,
    stats: caseStudy.businessStats.map((stat) => ({
      value: stat.value,
      label: stat.label,
    })),
  };
}

export function mapPublishedCasesToCardItems(
  cases: PublishedCaseStudy[],
  options?: DamiatCaseRouteOptions,
): CaseStudyItem[] {
  return cases.map((caseStudy) => mapPublishedCaseToCardItem(caseStudy, options));
}

export interface BuildCaseDetailPageWithRelatedOptions extends Omit<
  BuildCaseDetailPageOptions,
  'relatedCards'
> {
  relatedCases?: PublishedCaseStudy[];
}

export function buildCaseDetailPageProps(
  caseStudy: PublishedCaseStudy,
  options: BuildCaseDetailPageWithRelatedOptions,
): ReturnType<typeof buildCaseDetailPagePropsCore> {
  const relatedCards = (options.relatedCases ?? [])
    .filter((item) => item.slug !== caseStudy.slug)
    .map((item) => mapPublishedCaseToCardItem(item, options));

  return buildCaseDetailPagePropsCore(caseStudy, {
    ...options,
    relatedCards,
  });
}
