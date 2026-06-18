import type { CreatePartnerFields, UpdatePartnerFields } from '../types/partner.js';

const MAX_NAME_LENGTH = 200;
const MAX_HREF_LENGTH = 500;

export function normalizePartnerName(value: string): string {
  return value.trim();
}

export function normalizePartnerHref(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed || undefined;
}

export function validateCreatePartnerFields(fields: unknown): {
  ok: true;
  data: CreatePartnerFields;
} | {
  ok: false;
  message: string;
} {
  if (!fields || typeof fields !== 'object') {
    return { ok: false, message: 'Ожидаются поля формы' };
  }

  const input = fields as Record<string, unknown>;
  const name = typeof input.name === 'string' ? normalizePartnerName(input.name) : '';

  if (!name) {
    return { ok: false, message: 'Поле name обязательно' };
  }

  if (name.length > MAX_NAME_LENGTH) {
    return { ok: false, message: `name: не более ${MAX_NAME_LENGTH} символов` };
  }

  const hrefRaw = typeof input.href === 'string' ? input.href : undefined;
  const href = normalizePartnerHref(hrefRaw);

  if (href && href.length > MAX_HREF_LENGTH) {
    return { ok: false, message: `href: не более ${MAX_HREF_LENGTH} символов` };
  }

  return {
    ok: true,
    data: {
      name,
      href,
    },
  };
}

export function validateUpdatePartnerFields(fields: unknown): {
  ok: true;
  data: UpdatePartnerFields;
} | {
  ok: false;
  message: string;
} {
  if (!fields || typeof fields !== 'object') {
    return { ok: false, message: 'Ожидаются поля формы' };
  }

  const input = fields as Record<string, unknown>;
  const data: UpdatePartnerFields = {};

  if (input.name !== undefined) {
    if (typeof input.name !== 'string') {
      return { ok: false, message: 'name должен быть строкой' };
    }
    const name = normalizePartnerName(input.name);
    if (!name) {
      return { ok: false, message: 'name не может быть пустым' };
    }
    if (name.length > MAX_NAME_LENGTH) {
      return { ok: false, message: `name: не более ${MAX_NAME_LENGTH} символов` };
    }
    data.name = name;
  }

  if (input.href !== undefined) {
    if (typeof input.href !== 'string') {
      return { ok: false, message: 'href должен быть строкой' };
    }
    const href = normalizePartnerHref(input.href);
    if (href && href.length > MAX_HREF_LENGTH) {
      return { ok: false, message: `href: не более ${MAX_HREF_LENGTH} символов` };
    }
    data.href = href ?? null;
  }

  return { ok: true, data };
}
