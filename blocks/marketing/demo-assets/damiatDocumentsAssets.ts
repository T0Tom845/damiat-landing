import type { DamiatDocumentItem } from '../DamiatDocumentsBlock/DamiatDocumentsBlock.types';
import patentReactorPdf from './documents/patent-reactor.pdf';
import patentReactorPreview from './documents/previews/patent-reactor.jpg';
import patent238462Pdf from './documents/patent-238462.pdf';
import patent238462Preview from './documents/previews/patent-238462.jpg';
import damiatBrochurePdf from './documents/damiat-brochure-sk.pdf';
import damiatBrochurePreview from './documents/previews/damiat-brochure-sk.jpg';

export const damiatDocumentItems: DamiatDocumentItem[] = [
  {
    id: 'patent-reactor',
    title: 'Патент на реактор',
    description: 'Изобретение — реактор для генерации этилена',
    kind: 'patent',
    previewSrc: patentReactorPreview,
    previewAlt: 'Первая страница патента на реактор DAMIAT',
    downloadHref: patentReactorPdf,
    downloadFileName: 'Патент реактор.pdf',
  },
  {
    id: 'patent-238462',
    title: 'Патент № 238462',
    description: 'Патент на технологию генерации этилена',
    kind: 'patent',
    previewSrc: patent238462Preview,
    previewAlt: 'Первая страница патента № 238462',
    downloadHref: patent238462Pdf,
    downloadFileName: 'Патент_238462.pdf',
  },
  {
    id: 'damiat-brochure-sk',
    title: 'Презентация DAMIAT',
    description: 'Буклет о генераторе этилена и платформе',
    kind: 'presentation',
    previewSrc: damiatBrochurePreview,
    previewAlt: 'Первая страница презентации DAMIAT',
    downloadHref: damiatBrochurePdf,
    downloadFileName: 'Damiat_буклет+Ск.pdf',
  },
];
