import React from 'react';
import { SectionShell } from '../../_shared/SectionShell';
import { BlockSectionHeader } from '../../_shared/BlockSectionHeader';
import { SOLUTIONS_EQUAL_GRID_CLASS } from '../../_shared/blockLayout';
import { cn } from '../../../components/primitives/_shared';
import { DocumentCard } from './DocumentCard';
import type { DamiatDocumentsBlockProps } from './DamiatDocumentsBlock.types';

export type {
  DamiatDocumentsBlockProps,
  DamiatDocumentItem,
  DamiatDocumentKind,
} from './DamiatDocumentsBlock.types';

export const DamiatDocumentsBlock: React.FC<DamiatDocumentsBlockProps> = ({
  title = 'Документы',
  subtitle = 'Патенты на технологию и презентация продукта — скачайте для ознакомления.',
  documents,
  className,
}) => {
  if (documents.length === 0) return null;

  return (
    <SectionShell
      recipe="section.features"
      appearance="muted"
      className={className}
      aria-label="Documents"
    >
      <div className="flex w-full min-w-0 flex-col" style={{ gap: 'var(--space-section-content-l)' }}>
        <BlockSectionHeader title={title} subtitle={subtitle} />

        <div className={cn(SOLUTIONS_EQUAL_GRID_CLASS, 'max-[767px]:justify-items-center')}>
          {documents.map((document) => (
            <DocumentCard key={document.id} {...document} />
          ))}
        </div>
      </div>
    </SectionShell>
  );
};

DamiatDocumentsBlock.displayName = 'DamiatDocumentsBlock';
