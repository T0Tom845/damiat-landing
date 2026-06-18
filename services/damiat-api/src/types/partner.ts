/** API shape aligned with frontend `AdminPartnerRecord`. */
export interface PartnerDto {
  id: string;
  kind: 'partner';
  name: string;
  imageSrc?: string;
  href?: string;
  updatedAt: string;
}

export interface CreatePartnerFields {
  name: string;
  href?: string;
}

export interface UpdatePartnerFields {
  name?: string;
  /** `null` — явно очистить ссылку */
  href?: string | null;
}
