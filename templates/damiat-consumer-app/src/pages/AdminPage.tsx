import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AdminCaseDraft, AdminEventDraft, AdminPartnerRecord, AdminUserRecord } from '../../../../blocks/marketing/AdminContentEditorBlock/AdminContentEditor.types';
import { DamiatAdminPage, type AdminSectionId } from '../../../../blocks/marketing/DamiatAdminPage';
import {
  damiatAdminArgs,
} from '../../../../blocks/marketing/damiatAdminFixtures';
import { deleteAdminCase, getAdminCase, isNewAdminCase, listAdminCases, persistAdminCase } from '../api/adminCases';
import {
  deleteAdminEvent,
  getAdminEvent,
  isNewAdminEvent,
  listAdminEvents,
  persistAdminEvent,
} from '../api/adminEvents';
import {
  createAdminPartner,
  deleteAdminPartner,
  listAdminPartners,
} from '../api/adminPartners';
import {
  deleteAdminUser,
  isNewAdminUser,
  listAdminUsers,
  persistAdminUser,
} from '../api/adminUsers';
import { ApiError } from '../api/http';
import { useAuth } from '../auth/AuthContext';

export function AdminPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [cases, setCases] = useState<AdminCaseDraft[]>([]);
  const [casesLoading, setCasesLoading] = useState(true);
  const [casesError, setCasesError] = useState<string | null>(null);
  const [events, setEvents] = useState<AdminEventDraft[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [partners, setPartners] = useState<AdminPartnerRecord[]>([]);
  const [partnersLoading, setPartnersLoading] = useState(true);
  const [partnersError, setPartnersError] = useState<string | null>(null);

  const userLabel = user?.name ?? user?.email ?? damiatAdminArgs.userLabel;

  useEffect(() => {
    let cancelled = false;

    async function loadCases() {
      setCasesLoading(true);
      setCasesError(null);
      try {
        const items = await listAdminCases();
        if (!cancelled) {
          setCases(items);
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof ApiError
              ? error.message
              : error instanceof Error
                ? error.message
                : 'Не удалось загрузить кейсы';
          setCasesError(message);
        }
      } finally {
        if (!cancelled) {
          setCasesLoading(false);
        }
      }
    }

    loadCases();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadEvents() {
      setEventsLoading(true);
      setEventsError(null);
      try {
        const items = await listAdminEvents();
        if (!cancelled) {
          setEvents(items);
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof ApiError
              ? error.message
              : error instanceof Error
                ? error.message
                : 'Не удалось загрузить мероприятия';
          setEventsError(message);
        }
      } finally {
        if (!cancelled) {
          setEventsLoading(false);
        }
      }
    }

    loadEvents();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      setUsersLoading(true);
      setUsersError(null);
      try {
        const items = await listAdminUsers();
        if (!cancelled) {
          setUsers(items);
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof ApiError
              ? error.message
              : error instanceof Error
                ? error.message
                : 'Не удалось загрузить пользователей';
          setUsersError(message);
        }
      } finally {
        if (!cancelled) {
          setUsersLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  const reloadUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError(null);
    try {
      const items = await listAdminUsers();
      setUsers(items);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'Не удалось загрузить пользователей';
      setUsersError(message);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  const handleActiveSectionChange = useCallback(
    (section: AdminSectionId) => {
      if (section === 'users') {
        void reloadUsers();
      }
    },
    [reloadUsers],
  );

  useEffect(() => {
    let cancelled = false;

    async function loadPartners() {
      setPartnersLoading(true);
      setPartnersError(null);
      try {
        const items = await listAdminPartners();
        if (!cancelled) {
          setPartners(items);
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof ApiError
              ? error.message
              : error instanceof Error
                ? error.message
                : 'Не удалось загрузить партнёров';
          setPartnersError(message);
        }
      } finally {
        if (!cancelled) {
          setPartnersLoading(false);
        }
      }
    }

    loadPartners();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleCasesChange = useCallback((items: AdminCaseDraft[]) => {
    setCases(items);
  }, []);

  const handleEventsChange = useCallback((items: AdminEventDraft[]) => {
    setEvents(items);
  }, []);

  const handleUsersChange = useCallback((items: AdminUserRecord[]) => {
    setUsers(items);
  }, []);

  const handlePartnersChange = useCallback((items: AdminPartnerRecord[]) => {
    setPartners(items);
  }, []);

  const handleCasePersist = useCallback(async (draft: AdminCaseDraft) => {
    const saved = await persistAdminCase(draft);
    setCases((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      if (exists) {
        return prev.map((item) => (item.id === saved.id ? saved : item));
      }
      if (isNewAdminCase(draft)) {
        return prev.filter((item) => item.id !== draft.id).concat(saved);
      }
      return [...prev, saved];
    });
    return saved;
  }, []);

  const handleEventPersist = useCallback(async (draft: AdminEventDraft) => {
    const saved = await persistAdminEvent(draft);
    setEvents((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      if (exists) {
        return prev.map((item) => (item.id === saved.id ? saved : item));
      }
      if (isNewAdminEvent(draft)) {
        return prev.filter((item) => item.id !== draft.id).concat(saved);
      }
      return [...prev, saved];
    });
    return saved;
  }, []);

  const handleCaseDelete = useCallback(async (id: string) => {
    if (!id.startsWith('new-')) {
      await deleteAdminCase(id);
    }
    setCases((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleEventDelete = useCallback(async (id: string) => {
    if (!id.startsWith('new-')) {
      await deleteAdminEvent(id);
    }
    setEvents((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleUserPersist = useCallback(async (draft: AdminUserRecord, password?: string) => {
    const saved = await persistAdminUser(draft, password);
    setUsers((prev) => {
      const exists = prev.some((item) => item.id === saved.id);
      if (exists) {
        return prev.map((item) => (item.id === saved.id ? saved : item));
      }
      if (isNewAdminUser(draft)) {
        return prev.filter((item) => item.id !== draft.id).concat(saved);
      }
      return [...prev, saved];
    });
    return saved;
  }, []);

  const handleUserDelete = useCallback(async (id: string) => {
    if (!id.startsWith('new-')) {
      await deleteAdminUser(id);
    }
    setUsers((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handlePartnerCreate = useCallback(
    async (name: string, logo: File, href?: string) => {
      return createAdminPartner({ name, logo, href });
    },
    [],
  );

  const handlePartnerDelete = useCallback(async (id: string) => {
    await deleteAdminPartner(id);
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/', { replace: true });
  }, [logout, navigate]);

  const contentError = casesError ?? eventsError ?? usersError ?? partnersError;

  return (
    <>
      {contentError ? (
        <div
          className="border-b border-[var(--color-border-danger)] bg-[var(--color-surface-danger-subtle)] px-[var(--space-page-inline)] py-[var(--space-section-stack-s)] text-style-body text-[var(--color-text-danger)]"
          role="alert"
        >
          {contentError}
        </div>
      ) : null}
      <DamiatAdminPage
        storageLabel={damiatAdminArgs.storageLabel}
        nav={damiatAdminArgs.nav}
        defaultSection="cases"
        cases={cases}
        onCasesChange={handleCasesChange}
        onCasePersist={handleCasePersist}
        onCaseDelete={handleCaseDelete}
        onCaseLoad={getAdminCase}
        casesLoading={casesLoading}
        events={events}
        onEventsChange={handleEventsChange}
        onEventPersist={handleEventPersist}
        onEventDelete={handleEventDelete}
        onEventLoad={getAdminEvent}
        eventsLoading={eventsLoading}
        users={users}
        onUsersChange={handleUsersChange}
        onUserPersist={handleUserPersist}
        onUserDelete={handleUserDelete}
        usersLoading={usersLoading}
        partners={partners}
        onPartnersChange={handlePartnersChange}
        onPartnerCreate={handlePartnerCreate}
        onPartnerDelete={handlePartnerDelete}
        partnersLoading={partnersLoading}
        initialEvents={[]}
        initialUsers={[]}
        userLabel={userLabel}
        onLogout={handleLogout}
        onActiveSectionChange={handleActiveSectionChange}
        className="min-h-screen"
      />
    </>
  );
}
