import type { PartnerItem } from './PartnersBlock/PartnersBlock.types';

/** Public partner record from `GET /api/partners`. */
export interface PublishedPartner {
  id: string;
  kind: 'partner';
  name: string;
  imageSrc?: string;
  href?: string;
  updatedAt: string;
}

export function mapPublishedPartnersToItems(partners: PublishedPartner[]): PartnerItem[] {
  return partners.map((partner) => ({
    id: partner.id,
    name: partner.name,
    imageSrc: partner.imageSrc,
    href: partner.href,
    imageAlt: partner.name,
  }));
}
