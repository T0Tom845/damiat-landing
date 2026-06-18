import React, { useCallback, useState } from 'react';
import { toast } from '../../../components/primitives/Toast';
import { cn } from '../../../components/primitives/_shared';
import { ADMIN_WORKSPACE_CLASS } from '../../_shared/blockLayout';
import { AdminContentEditorBlock } from '../AdminContentEditorBlock';
import type {
  AdminCaseDraft,
  AdminContentDraft,
  AdminContentKind,
  AdminEventDraft,
} from '../AdminContentEditorBlock/AdminContentEditor.types';
import { normalizeContentDraft } from '../AdminContentEditorBlock/AdminContentEditor.types';
import { AdminContentListBlock } from '../AdminContentListBlock';

export interface AdminContentWorkspaceBlockProps {
  kind: AdminContentKind;
  items: AdminContentDraft[];
  onItemsChange: (items: AdminContentDraft[]) => void;
  /** When set, save/publish call API before updating local state. */
  onPersistItem?: (draft: AdminContentDraft) => Promise<AdminContentDraft>;
  /** When set, delete calls API before updating local state. */
  onRemoveItem?: (id: string) => Promise<void>;
  /** Load full record before opening editor (e.g. GET /admin/cases/:id). */
  onLoadItem?: (id: string) => Promise<AdminContentDraft>;
  loading?: boolean;
  className?: string;
  initialView?: 'list' | 'edit';
  initialSelectedId?: string;
}

function createEmptyDraft(kind: AdminContentKind): AdminContentDraft {
  const id = `new-${kind}-${Date.now()}`;
  const base = {
    id,
    kind,
    title: kind === 'case' ? 'Новый кейс' : 'Новое мероприятие',
    status: 'draft' as const,
    updatedAt: new Date().toISOString().slice(0, 10),
    slug: id,
    seoTitle: '',
    anchorNav: [{ id: 'section-1', label: 'Раздел 1' }],
  };

  if (kind === 'case') {
    return {
      ...base,
      kind: 'case',
      heroBreadcrumbs: ['Главная', 'Кейсы'],
      heroTitle: '',
      leadParagraphs: [''],
      highlights: [],
      trailParagraphs: [],
      businessStats: [],
      implementedItems: [],
      narrativeSections: [{ title: 'Раздел', paragraphs: [''] }],
    } satisfies AdminCaseDraft;
  }

  return {
    ...base,
    kind: 'event',
    format: 'online',
    date: '',
    eventTitle: '',
    paragraphs: [''],
  } satisfies AdminEventDraft;
}

export const AdminContentWorkspaceBlock: React.FC<AdminContentWorkspaceBlockProps> = ({
  kind,
  items,
  onItemsChange,
  onPersistItem,
  onRemoveItem,
  onLoadItem,
  loading = false,
  initialView = 'list',
  initialSelectedId,
  className,
}) => {
  const [view, setView] = useState<'list' | 'edit'>(initialView);
  const [selectedId, setSelectedId] = useState<string | undefined>(initialSelectedId);
  const [draft, setDraft] = useState<AdminContentDraft | null>(() => {
    if (initialView === 'edit' && initialSelectedId) {
      return items.find((item) => item.id === initialSelectedId) ?? null;
    }
    return null;
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingDraft, setIsLoadingDraft] = useState(false);

  const upsertItem = useCallback(
    (nextDraft: AdminContentDraft) => {
      const updated = {
        ...nextDraft,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      const withoutStale = items.filter(
        (item) => item.id !== updated.id && item.slug !== updated.slug,
      );
      onItemsChange([...withoutStale, updated]);
      setDraft(updated);
    },
    [items, onItemsChange],
  );

  const handleCreate = () => {
    const next = createEmptyDraft(kind);
    setDraft(next);
    setSelectedId(next.id);
    setView('edit');
  };

  const handleEdit = async (id: string) => {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;

    setSelectedId(id);
    setView('edit');

    if (onLoadItem && !id.startsWith('new-')) {
      setIsLoadingDraft(true);
      setDraft(null);
      try {
        const loaded = await onLoadItem(id);
        setDraft(normalizeContentDraft(loaded));
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Не удалось загрузить';
        toast({ appearance: 'error', title: message });
        setView('list');
        setDraft(null);
        setSelectedId(undefined);
      } finally {
        setIsLoadingDraft(false);
      }
      return;
    }

    setDraft(normalizeContentDraft(item));
  };

  const handleDelete = async (id: string) => {
    try {
      if (onRemoveItem) {
        await onRemoveItem(id);
      }
      onItemsChange(items.filter((item) => item.id !== id));
      toast({ appearance: 'success', title: 'Запись удалена' });
      setView('list');
      setDraft(null);
      setSelectedId(undefined);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Не удалось удалить';
      toast({ appearance: 'error', title: message });
    }
  };

  const persistDraft = async (nextDraft: AdminContentDraft, successTitle: string) => {
    if (isSaving) return;

    setIsSaving(true);
    try {
      const saved = onPersistItem ? await onPersistItem(nextDraft) : nextDraft;
      upsertItem(normalizeContentDraft(saved));
      toast({ appearance: 'success', title: successTitle });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Не удалось сохранить';
      toast({ appearance: 'error', title: message });
    } finally {
      setIsSaving(false);
    }
  };

  if (view === 'edit') {
    if (isLoadingDraft || !draft) {
      return (
        <div className={cn(ADMIN_WORKSPACE_CLASS, className)}>
          <p className="m-0 text-style-body text-[var(--color-text-secondary)]">Загрузка…</p>
        </div>
      );
    }

    return (
      <div className={cn(ADMIN_WORKSPACE_CLASS, className)}>
        <AdminContentEditorBlock
          draft={draft}
          onChange={(next) => setDraft(normalizeContentDraft(next))}
          onBack={() => setView('list')}
          onSave={(next) => persistDraft(next, 'Черновик сохранён')}
          onPublish={(next) => persistDraft({ ...next, status: 'published' }, 'Опубликовано')}
          onDelete={handleDelete}
          saveDisabled={isSaving || loading}
        />
      </div>
    );
  }

  return (
    <div className={cn(ADMIN_WORKSPACE_CLASS, className)}>
      <AdminContentListBlock
        kind={kind}
        items={items.filter((item) => item.kind === kind)}
        onCreate={handleCreate}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
      />
    </div>
  );
};

AdminContentWorkspaceBlock.displayName = 'AdminContentWorkspaceBlock';
