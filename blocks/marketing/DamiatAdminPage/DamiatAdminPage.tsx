import React, { useState } from 'react';
import { AppShellBlock, type AppShellBlockProps } from '../AppShellBlock';
import { AdminContentWorkspaceBlock } from '../AdminContentWorkspaceBlock';
import type {
  AdminCaseDraft,
  AdminContentDraft,
  AdminEventDraft,
  AdminPartnerRecord,
  AdminUserRecord,
} from '../AdminContentEditorBlock/AdminContentEditor.types';
import { AdminPartnersWorkspaceBlock } from '../AdminPartnersWorkspaceBlock';
import { AdminUsersWorkspaceBlock } from '../AdminUsersWorkspaceBlock';

export type AdminSectionId = 'cases' | 'events' | 'users' | 'partners';

export interface DamiatAdminPageProps {
  logo?: AppShellBlockProps['logo'];
  storageLabel: string;
  userLabel: string;
  nav: AppShellBlockProps['nav'];
  defaultSection?: AdminSectionId;
  /** Storybook / offline: internal state from fixtures */
  initialCases?: AdminCaseDraft[];
  /** App: cases loaded from API */
  cases?: AdminCaseDraft[];
  onCasesChange?: (cases: AdminCaseDraft[]) => void;
  onCasePersist?: (draft: AdminCaseDraft) => Promise<AdminCaseDraft>;
  onCaseDelete?: (id: string) => Promise<void>;
  onCaseLoad?: (id: string) => Promise<AdminCaseDraft>;
  casesLoading?: boolean;
  /** App: events loaded from API */
  events?: AdminEventDraft[];
  onEventsChange?: (events: AdminEventDraft[]) => void;
  onEventPersist?: (draft: AdminEventDraft) => Promise<AdminEventDraft>;
  onEventDelete?: (id: string) => Promise<void>;
  onEventLoad?: (id: string) => Promise<AdminEventDraft>;
  eventsLoading?: boolean;
  /** App: users loaded from API */
  users?: AdminUserRecord[];
  onUsersChange?: (users: AdminUserRecord[]) => void;
  onUserPersist?: (record: AdminUserRecord, password?: string) => Promise<AdminUserRecord>;
  onUserDelete?: (id: string) => Promise<void>;
  usersLoading?: boolean;
  initialEvents: AdminEventDraft[];
  initialUsers: AdminUserRecord[];
  initialPartners?: AdminPartnerRecord[];
  /** App: partners loaded from API */
  partners?: AdminPartnerRecord[];
  onPartnersChange?: (partners: AdminPartnerRecord[]) => void;
  onPartnerCreate?: (name: string, logo: File, href?: string) => Promise<AdminPartnerRecord>;
  onPartnerDelete?: (id: string) => Promise<void>;
  partnersLoading?: boolean;
  /** Storybook: open editor on mount */
  initialContentView?: 'list' | 'edit';
  initialContentSelectedId?: string;
  onLogout?: AppShellBlockProps['onLogout'];
  logoutLabel?: AppShellBlockProps['logoutLabel'];
  onActiveSectionChange?: (section: AdminSectionId) => void;
  className?: string;
}

export const DamiatAdminPage: React.FC<DamiatAdminPageProps> = ({
  logo,
  storageLabel,
  userLabel,
  nav,
  defaultSection = 'cases',
  initialCases = [],
  cases: casesProp,
  onCasesChange,
  onCasePersist,
  onCaseDelete,
  onCaseLoad,
  casesLoading = false,
  events: eventsProp,
  onEventsChange,
  onEventPersist,
  onEventDelete,
  onEventLoad,
  eventsLoading = false,
  users: usersProp,
  onUsersChange,
  onUserPersist,
  onUserDelete,
  usersLoading = false,
  initialEvents,
  initialUsers,
  initialPartners = [],
  partners: partnersProp,
  onPartnersChange,
  onPartnerCreate,
  onPartnerDelete,
  partnersLoading = false,
  initialContentView = 'list',
  initialContentSelectedId,
  onLogout,
  logoutLabel,
  onActiveSectionChange,
  className,
}) => {
  const [activeSection, setActiveSection] = useState<AdminSectionId>(defaultSection);
  const [internalCases, setInternalCases] = useState<AdminCaseDraft[]>(initialCases);
  const cases = casesProp ?? internalCases;
  const setCases = onCasesChange ?? setInternalCases;
  const [events, setEvents] = useState<AdminEventDraft[]>(initialEvents);
  const eventsItems = eventsProp ?? events;
  const setEventsItems = onEventsChange ?? setEvents;
  const [users, setUsers] = useState<AdminUserRecord[]>(initialUsers);
  const usersItems = usersProp ?? users;
  const setUsersItems = onUsersChange ?? setUsers;
  const [partners, setPartners] = useState<AdminPartnerRecord[]>(initialPartners);
  const partnersItems = partnersProp ?? partners;
  const setPartnersItems = onPartnersChange ?? setPartners;

  const contentItems: AdminContentDraft[] = [...cases, ...eventsItems];

  const handleContentChange = (items: AdminContentDraft[]) => {
    setCases(items.filter((item): item is AdminCaseDraft => item.kind === 'case'));
    setEventsItems(items.filter((item): item is AdminEventDraft => item.kind === 'event'));
  };

  return (
    <AppShellBlock
      logo={logo}
      storageLabel={storageLabel}
      userLabel={userLabel}
      nav={nav}
      activeId={activeSection}
      onNavigate={(id) => {
        const section = id as AdminSectionId;
        setActiveSection(section);
        onActiveSectionChange?.(section);
      }}
      onLogout={onLogout}
      logoutLabel={logoutLabel}
      className={className}
    >
      {activeSection === 'cases' ? (
        <AdminContentWorkspaceBlock
          kind="case"
          items={contentItems}
          onItemsChange={handleContentChange}
          onPersistItem={
            onCasePersist
              ? (draft) => (draft.kind === 'case' ? onCasePersist(draft) : Promise.resolve(draft))
              : undefined
          }
          onRemoveItem={onCaseDelete}
          onLoadItem={
            onCaseLoad
              ? (id) => onCaseLoad(id)
              : undefined
          }
          loading={casesLoading}
          initialView={defaultSection === 'cases' ? initialContentView : 'list'}
          initialSelectedId={defaultSection === 'cases' ? initialContentSelectedId : undefined}
        />
      ) : null}
      {activeSection === 'events' ? (
        <AdminContentWorkspaceBlock
          kind="event"
          items={contentItems}
          onItemsChange={handleContentChange}
          onPersistItem={
            onEventPersist
              ? (draft) => (draft.kind === 'event' ? onEventPersist(draft) : Promise.resolve(draft))
              : undefined
          }
          onRemoveItem={onEventDelete}
          onLoadItem={
            onEventLoad
              ? (id) => onEventLoad(id)
              : undefined
          }
          loading={eventsLoading}
          initialView={defaultSection === 'events' ? initialContentView : 'list'}
          initialSelectedId={defaultSection === 'events' ? initialContentSelectedId : undefined}
        />
      ) : null}
      {activeSection === 'users' ? (
        <AdminUsersWorkspaceBlock
          users={usersItems}
          onUsersChange={setUsersItems}
          onUserPersist={onUserPersist}
          onUserDelete={onUserDelete}
          loading={usersLoading}
        />
      ) : null}
      {activeSection === 'partners' ? (
        <AdminPartnersWorkspaceBlock
          partners={partnersItems}
          onPartnersChange={setPartnersItems}
          onPartnerCreate={onPartnerCreate}
          onPartnerDelete={onPartnerDelete}
          loading={partnersLoading}
        />
      ) : null}
    </AppShellBlock>
  );
};

DamiatAdminPage.displayName = 'DamiatAdminPage';
