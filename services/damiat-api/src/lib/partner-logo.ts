import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const PARTNER_LOGO_PUBLIC_PREFIX = '/uploads/partners';

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
]);

const MIME_TO_EXTENSION: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
};

export const MAX_PARTNER_LOGO_BYTES = 2 * 1024 * 1024;

export function getPartnersUploadDir(): string {
  return (
    process.env.PARTNERS_UPLOAD_DIR ??
    path.join(process.cwd(), 'data', 'uploads', 'partners')
  );
}

export function resolveLogoExtension(mimetype: string, filename?: string): string | null {
  const fromMime = MIME_TO_EXTENSION[mimetype];
  if (fromMime) {
    return fromMime;
  }

  if (!filename) {
    return null;
  }

  const ext = path.extname(filename).toLowerCase();
  if (['.png', '.jpg', '.jpeg', '.webp', '.svg'].includes(ext)) {
    return ext === '.jpeg' ? '.jpg' : ext;
  }

  return null;
}

export function buildPartnerLogoFilename(partnerId: string, extension: string): string {
  const normalizedExt = extension.startsWith('.') ? extension : `.${extension}`;
  return `${partnerId}${normalizedExt}`;
}

export function buildPartnerLogoUrl(logoFilename: string | null | undefined): string | undefined {
  if (!logoFilename) {
    return undefined;
  }
  return `${PARTNER_LOGO_PUBLIC_PREFIX}/${logoFilename}`;
}

export function getPartnerLogoAbsolutePath(logoFilename: string): string {
  return path.join(getPartnersUploadDir(), logoFilename);
}

export function validatePartnerLogoUpload(
  mimetype: string,
  sizeBytes: number,
  filename?: string,
): { ok: true; extension: string } | { ok: false; message: string } {
  if (!ALLOWED_MIME_TYPES.has(mimetype)) {
    return {
      ok: false,
      message: 'Логотип: допустимы PNG, JPEG, WebP или SVG',
    };
  }

  if (sizeBytes <= 0) {
    return { ok: false, message: 'Файл логотипа пустой' };
  }

  if (sizeBytes > MAX_PARTNER_LOGO_BYTES) {
    return {
      ok: false,
      message: `Логотип: не более ${MAX_PARTNER_LOGO_BYTES / (1024 * 1024)} МБ`,
    };
  }

  const extension = resolveLogoExtension(mimetype, filename);
  if (!extension) {
    return { ok: false, message: 'Не удалось определить расширение логотипа' };
  }

  return { ok: true, extension };
}

export async function ensurePartnersUploadDir(): Promise<void> {
  await mkdir(getPartnersUploadDir(), { recursive: true });
}

export async function savePartnerLogo(
  partnerId: string,
  buffer: Buffer,
  extension: string,
): Promise<string> {
  await ensurePartnersUploadDir();
  const logoFilename = buildPartnerLogoFilename(partnerId, extension);
  const absolutePath = getPartnerLogoAbsolutePath(logoFilename);
  await writeFile(absolutePath, buffer);
  return logoFilename;
}

export async function deletePartnerLogo(logoFilename: string | null | undefined): Promise<void> {
  if (!logoFilename) {
    return;
  }

  try {
    await unlink(getPartnerLogoAbsolutePath(logoFilename));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error;
    }
  }
}
