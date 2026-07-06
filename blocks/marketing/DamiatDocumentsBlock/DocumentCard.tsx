import React from 'react';
import { Badge } from '../../../components/primitives/Badge';
import { DownloadIcon } from '../../../components/icons';
import {
  BLOCK_CARD_STANDARD_INSET_CLASS,
  BLOCK_CARD_STANDARD_INTERACTIVE_CLASS,
  BLOCK_CARD_STANDARD_RADIUS_CLASS,
  BLOCK_CHROME_ROUND_ARROW_BUTTON_CLASS,
} from '../../_shared/blockLayout';
import { cn } from '../../../components/primitives/_shared';
import type { DamiatDocumentItem, DamiatDocumentKind } from './DamiatDocumentsBlock.types';

const DOCUMENT_KIND_LABEL: Record<DamiatDocumentKind, string> = {
  patent: 'Патент',
  presentation: 'Презентация',
};

const DOCUMENT_PREVIEW_CLASS = cn(
  BLOCK_CARD_STANDARD_RADIUS_CLASS,
  'aspect-[210/297] w-full shrink-0 object-cover object-top bg-[var(--color-surface-2)]',
);

const DOCUMENT_CARD_LINK_CLASS = cn(
  'group relative flex h-full w-full min-w-0 flex-col no-underline text-inherit',
  BLOCK_CARD_STANDARD_INSET_CLASS,
  'gap-[var(--space-section-stack-m)]',
);

const DOCUMENT_DOWNLOAD_CHIP_CLASS = cn(
  BLOCK_CHROME_ROUND_ARROW_BUTTON_CLASS,
  'absolute right-[var(--space-inset-l)] top-[var(--space-inset-l)]',
  'desktop:right-[var(--space-inset-xl)] desktop:top-[var(--space-inset-xl)]',
  'border-[var(--color-border-base)] bg-[var(--color-surface-1)]/90 text-[var(--color-text-primary)]',
  'backdrop-blur-sm',
  'group-hover:border-transparent group-hover:bg-[var(--color-brand-primary)] group-hover:text-[var(--color-text-on-brand)]',
  'group-hover:scale-105',
);

export interface DocumentCardProps extends DamiatDocumentItem {
  className?: string;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  title,
  description,
  kind,
  previewSrc,
  previewAlt,
  downloadHref,
  downloadFileName,
  className,
}) => (
  <article className={cn(BLOCK_CARD_STANDARD_INTERACTIVE_CLASS, 'h-full', className)}>
    <a
      href={downloadHref}
      download={downloadFileName}
      className={DOCUMENT_CARD_LINK_CLASS}
      aria-label={`Скачать: ${title}`}
    >
      <div className="relative w-full min-w-0">
        <img src={previewSrc} alt={previewAlt} className={DOCUMENT_PREVIEW_CLASS} loading="lazy" />
        <span className={DOCUMENT_DOWNLOAD_CHIP_CLASS} aria-hidden="true">
          <DownloadIcon size={18} />
        </span>
      </div>

      <div className="flex min-w-0 flex-col gap-[var(--space-section-stack-s)]">
        <Badge appearance="outline" size="sm" className="w-fit">
          {DOCUMENT_KIND_LABEL[kind]}
        </Badge>
        <h3 className="m-0 font-medium text-style-h4 text-[var(--color-text-primary)]">{title}</h3>
        {description ? (
          <p className="m-0 text-style-body-sm text-[var(--color-text-secondary)]">{description}</p>
        ) : null}
        <p className="m-0 text-style-caption-xs uppercase tracking-wide text-[var(--color-text-muted)]">
          Нажмите, чтобы скачать PDF
        </p>
      </div>
    </a>
  </article>
);

DocumentCard.displayName = 'DocumentCard';
