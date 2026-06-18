import type { Partner } from '@prisma/client';
import type { PartnerDto } from '../types/partner.js';
import { buildPartnerLogoUrl } from './partner-logo.js';

function formatUpdatedAt(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function toPartnerDto(record: Partner): PartnerDto {
  return {
    id: record.id,
    kind: 'partner',
    name: record.name,
    imageSrc: buildPartnerLogoUrl(record.logoFilename),
    href: record.href ?? undefined,
    updatedAt: formatUpdatedAt(record.updatedAt),
  };
}
