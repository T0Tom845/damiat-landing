export type DamiatDocumentKind = 'patent' | 'presentation';

export interface DamiatDocumentItem {
  id: string;
  title: string;
  description?: string;
  kind: DamiatDocumentKind;
  previewSrc: string;
  previewAlt: string;
  downloadHref: string;
  downloadFileName: string;
}

export interface DamiatDocumentsBlockProps {
  title?: string;
  subtitle?: string;
  documents: DamiatDocumentItem[];
  className?: string;
}
