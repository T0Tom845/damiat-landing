import React, { useId, useState } from 'react';
import { Button } from '../../../components/primitives/Button';
import { Chip } from '../../../components/primitives/Chip';
import { Input } from '../../../components/primitives/Input';
import { Modal } from '../../../components/primitives/Modal';
import { Select } from '../../../components/primitives/Select';
import { Table } from '../../../components/primitives/Table';
import { toast, Toaster } from '../../../components/primitives/Toast';
import { cn } from '../../../components/primitives/_shared';
import {
  ADMIN_FORM_FIELD_CLASS,
  ADMIN_FORM_FIELD_LABEL_CLASS,
  ADMIN_FORM_STACK_CLASS,
  ADMIN_TABLE_WRAP_CLASS,
  ADMIN_TOOLBAR_ACTIONS_CLASS,
  ADMIN_TOOLBAR_CLASS,
  ADMIN_TOOLBAR_TITLE_CLASS,
  ADMIN_WORKSPACE_CLASS,
} from '../../_shared/blockLayout';
import type { AdminUserRecord } from '../AdminContentEditorBlock/AdminContentEditor.types';

export interface AdminUsersWorkspaceBlockProps {
  users: AdminUserRecord[];
  onUsersChange: (users: AdminUserRecord[]) => void;
  onUserPersist?: (record: AdminUserRecord, password?: string) => Promise<AdminUserRecord>;
  onUserDelete?: (id: string) => Promise<void>;
  loading?: boolean;
  className?: string;
}

type UserModalMode = 'generate' | 'edit' | 'send' | 'add' | null;

const PASSWORD_STATUS_LABEL: Record<AdminUserRecord['passwordStatus'], string> = {
  active: 'Активен',
  pending: 'Ожидает',
  expired: 'Истёк',
};

const ROLE_OPTIONS = [
  { value: 'Оператор', label: 'Оператор' },
  { value: 'Менеджер', label: 'Менеджер' },
  { value: 'Администратор', label: 'Администратор' },
];

const PASSWORD_STATUS_OPTIONS = (
  Object.entries(PASSWORD_STATUS_LABEL) as Array<[AdminUserRecord['passwordStatus'], string]>
).map(([value, label]) => ({ value, label }));

function mockPassword() {
  return `Dmt-${Math.random().toString(36).slice(2, 10)}!`;
}

function emptyUserForm(): AdminUserRecord {
  return {
    id: `new-${Date.now()}`,
    organization: '',
    email: '',
    role: 'Оператор',
    passwordStatus: 'pending',
  };
}

export const AdminUsersWorkspaceBlock: React.FC<AdminUsersWorkspaceBlockProps> = ({
  users,
  onUsersChange,
  onUserPersist,
  onUserDelete,
  loading = false,
  className,
}) => {
  const orgId = useId();
  const emailId = useId();
  const roleId = useId();
  const passwordStatusId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const editOrgId = useId();
  const editEmailId = useId();
  const editRoleId = useId();
  const editPasswordStatusId = useId();
  const editPasswordId = useId();
  const editConfirmId = useId();

  const [modalMode, setModalMode] = useState<UserModalMode>(null);
  const [activeUser, setActiveUser] = useState<AdminUserRecord | null>(null);
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newUser, setNewUser] = useState<AdminUserRecord>(emptyUserForm());
  const [editUser, setEditUser] = useState<AdminUserRecord | null>(null);
  const [editPassword, setEditPassword] = useState('');
  const [editConfirmPassword, setEditConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const closeModal = () => {
    setModalMode(null);
    setActiveUser(null);
    setGeneratedPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setNewUser(emptyUserForm());
    setEditUser(null);
    setEditPassword('');
    setEditConfirmPassword('');
  };

  const upsertUser = (saved: AdminUserRecord) => {
    onUsersChange(
      users.some((user) => user.id === saved.id)
        ? users.map((user) => (user.id === saved.id ? saved : user))
        : [...users, saved],
    );
  };

  const persistUser = async (record: AdminUserRecord, password?: string) => {
    if (onUserPersist) {
      setSaving(true);
      try {
        const saved = await onUserPersist(record, password);
        upsertUser(saved);
        return saved;
      } finally {
        setSaving(false);
      }
    }

    upsertUser(record);
    return record;
  };

  const removeUser = async (id: string) => {
    if (onUserDelete) {
      setSaving(true);
      try {
        await onUserDelete(id);
      } finally {
        setSaving(false);
      }
    }
    onUsersChange(users.filter((user) => user.id !== id));
  };

  return (
    <section className={cn(ADMIN_WORKSPACE_CLASS, className)} aria-label="Пользователи">
      <Toaster position="top-right" />
      <div className={ADMIN_TOOLBAR_CLASS}>
        <h2 className={ADMIN_TOOLBAR_TITLE_CLASS}>Пользователи</h2>
        <div className={ADMIN_TOOLBAR_ACTIONS_CLASS}>
          <Button appearance="brand" size="md" onClick={() => setModalMode('add')} disabled={loading}>
            Добавить пользователя
          </Button>
        </div>
      </div>

      <div className={ADMIN_TABLE_WRAP_CLASS}>
        <Table
          size="md"
          appearance="striped"
          columns={[
            { key: 'organization', label: 'Организация', render: (row) => row.organization },
            { key: 'email', label: 'Email', render: (row) => row.email },
            { key: 'role', label: 'Роль', render: (row) => row.role },
            {
              key: 'passwordStatus',
              label: 'Пароль',
              render: (row) => (
                <Chip
                  appearance={row.passwordStatus === 'active' ? 'brand' : 'base'}
                  size="sm"
                  state={row.passwordStatus === 'active' ? 'selected' : 'base'}
                >
                  {PASSWORD_STATUS_LABEL[row.passwordStatus]}
                </Chip>
              ),
            },
            { key: 'lastLogin', label: 'Последний вход', render: (row) => row.lastLogin ?? '—' },
            {
              key: 'actions',
              label: 'Действия',
              cellType: 'actions',
              render: (row) => (
                <div className="flex flex-wrap gap-[var(--space-section-stack-s)]">
                  <Button
                    appearance="ghost"
                    size="sm"
                    disabled={loading || saving}
                    onClick={() => {
                      setActiveUser(row);
                      setGeneratedPassword(mockPassword());
                      setModalMode('generate');
                    }}
                  >
                    Сгенерировать
                  </Button>
                  <Button
                    appearance="ghost"
                    size="sm"
                    disabled={loading || saving}
                    onClick={() => {
                      setActiveUser(row);
                      setEditUser({ ...row });
                      setEditPassword('');
                      setEditConfirmPassword('');
                      setModalMode('edit');
                    }}
                  >
                    Изменить
                  </Button>
                  <Button
                    appearance="ghost"
                    size="sm"
                    disabled={loading || saving}
                    onClick={() => {
                      setActiveUser(row);
                      setModalMode('send');
                    }}
                  >
                    Отправить
                  </Button>
                  <Button
                    appearance="ghost"
                    size="sm"
                    disabled={loading || saving}
                    onClick={async () => {
                      if (!window.confirm(`Удалить пользователя ${row.email}?`)) {
                        return;
                      }
                      try {
                        await removeUser(row.id);
                        toast({ appearance: 'success', title: 'Пользователь удалён' });
                      } catch (error) {
                        toast({
                          appearance: 'danger',
                          title: 'Не удалось удалить пользователя',
                          description: error instanceof Error ? error.message : undefined,
                        });
                      }
                    }}
                  >
                    Удалить
                  </Button>
                </div>
              ),
            },
          ]}
          rows={loading ? [] : users}
          getRowKey={(row) => row.id}
        />
        {loading ? (
          <p className="m-0 px-[var(--space-page-inline)] py-[var(--space-section-stack-m)] text-style-body text-[var(--color-text-secondary)]">
            Загрузка пользователей…
          </p>
        ) : null}
      </div>

      <Modal
        open={modalMode === 'generate'}
        title="Сгенерированный пароль"
        content={
          activeUser ? (
            <div className={ADMIN_FORM_STACK_CLASS}>
              <p className="m-0 text-style-body text-[var(--color-text-secondary)]">
                Пользователь: {activeUser.organization} ({activeUser.email})
              </p>
              <Input appearance="outline" size="lg" fullWidth readOnly value={generatedPassword} />
            </div>
          ) : null
        }
        confirmLabel="Применить"
        cancelLabel="Закрыть"
        onConfirm={async () => {
          if (!activeUser) {
            closeModal();
            return;
          }

          try {
            const saved = await persistUser(
              { ...activeUser, passwordStatus: 'pending' },
              generatedPassword,
            );
            toast({ appearance: 'success', title: 'Пароль сгенерирован' });
            upsertUser(saved);
          } catch (error) {
            toast({
              appearance: 'danger',
              title: 'Не удалось сохранить пароль',
              description: error instanceof Error ? error.message : undefined,
            });
            return;
          }
          closeModal();
        }}
        onCancel={closeModal}
        onClose={closeModal}
      />

      <Modal
        open={modalMode === 'edit'}
        title="Изменить пользователя"
        content={
          editUser ? (
            <div className={ADMIN_FORM_STACK_CLASS}>
              <div className={ADMIN_FORM_FIELD_CLASS}>
                <label htmlFor={editOrgId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                  Организация
                </label>
                <Input
                  id={editOrgId}
                  appearance="outline"
                  size="lg"
                  fullWidth
                  value={editUser.organization === '—' ? '' : editUser.organization}
                  onChange={(event) =>
                    setEditUser({ ...editUser, organization: event.target.value })
                  }
                />
              </div>
              <div className={ADMIN_FORM_FIELD_CLASS}>
                <label htmlFor={editEmailId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                  Email
                </label>
                <Input
                  id={editEmailId}
                  appearance="outline"
                  size="lg"
                  fullWidth
                  type="email"
                  value={editUser.email}
                  onChange={(event) => setEditUser({ ...editUser, email: event.target.value })}
                />
              </div>
              <div className={ADMIN_FORM_FIELD_CLASS}>
                <label htmlFor={editRoleId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                  Роль
                </label>
                <Select
                  id={editRoleId}
                  size="lg"
                  value={editUser.role}
                  options={ROLE_OPTIONS}
                  onValueChange={(role) => setEditUser({ ...editUser, role })}
                />
              </div>
              <div className={ADMIN_FORM_FIELD_CLASS}>
                <label htmlFor={editPasswordStatusId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                  Статус пароля
                </label>
                <Select
                  id={editPasswordStatusId}
                  size="lg"
                  value={editUser.passwordStatus}
                  options={PASSWORD_STATUS_OPTIONS}
                  onValueChange={(passwordStatus) =>
                    setEditUser({
                      ...editUser,
                      passwordStatus: passwordStatus as AdminUserRecord['passwordStatus'],
                    })
                  }
                />
              </div>
              <div className={ADMIN_FORM_FIELD_CLASS}>
                <label htmlFor={editPasswordId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                  Новый пароль
                </label>
                <Input
                  id={editPasswordId}
                  appearance="outline"
                  size="lg"
                  fullWidth
                  type="password"
                  value={editPassword}
                  onChange={(event) => setEditPassword(event.target.value)}
                />
              </div>
              <div className={ADMIN_FORM_FIELD_CLASS}>
                <label htmlFor={editConfirmId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                  Подтверждение пароля
                </label>
                <Input
                  id={editConfirmId}
                  appearance="outline"
                  size="lg"
                  fullWidth
                  type="password"
                  value={editConfirmPassword}
                  onChange={(event) => setEditConfirmPassword(event.target.value)}
                />
              </div>
            </div>
          ) : null
        }
        confirmLabel="Сохранить"
        cancelLabel="Отмена"
        onConfirm={async () => {
          if (!editUser) {
            return;
          }

          if (!editUser.organization.trim() || !editUser.email.trim()) {
            toast({ appearance: 'warning', title: 'Заполните организацию и email' });
            return;
          }

          if (editPassword || editConfirmPassword) {
            if (editPassword.length < 8) {
              toast({ appearance: 'warning', title: 'Пароль: минимум 8 символов' });
              return;
            }
            if (editPassword !== editConfirmPassword) {
              toast({ appearance: 'warning', title: 'Пароли не совпадают' });
              return;
            }
          }

          try {
            await persistUser(
              {
                ...editUser,
                organization: editUser.organization.trim(),
                email: editUser.email.trim(),
              },
              editPassword || undefined,
            );
            toast({ appearance: 'success', title: 'Пользователь обновлён' });
            closeModal();
          } catch (error) {
            toast({
              appearance: 'danger',
              title: 'Не удалось сохранить пользователя',
              description: error instanceof Error ? error.message : undefined,
            });
          }
        }}
        onCancel={closeModal}
        onClose={closeModal}
      />

      <Modal
        open={modalMode === 'send'}
        title="Отправить пароль"
        content={
          activeUser ? (
            <p className="m-0 text-style-body text-[var(--color-text-secondary)]">
              Отправить новый пароль на {activeUser.email}?
            </p>
          ) : null
        }
        confirmLabel="Отправить"
        cancelLabel="Отмена"
        onConfirm={() => {
          if (activeUser) {
            toast({
              appearance: 'success',
              title: 'Пароль отправлен',
              description: activeUser.email,
            });
          }
          closeModal();
        }}
        onCancel={closeModal}
        onClose={closeModal}
      />

      <Modal
        open={modalMode === 'add'}
        title="Новый пользователь"
        content={
          <div className={ADMIN_FORM_STACK_CLASS}>
            <div className={ADMIN_FORM_FIELD_CLASS}>
              <label htmlFor={orgId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                Организация
              </label>
              <Input
                id={orgId}
                appearance="outline"
                size="lg"
                fullWidth
                value={newUser.organization}
                onChange={(event) => setNewUser({ ...newUser, organization: event.target.value })}
              />
            </div>
            <div className={ADMIN_FORM_FIELD_CLASS}>
              <label htmlFor={emailId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                Email
              </label>
              <Input
                id={emailId}
                appearance="outline"
                size="lg"
                fullWidth
                type="email"
                value={newUser.email}
                onChange={(event) => setNewUser({ ...newUser, email: event.target.value })}
              />
            </div>
            <div className={ADMIN_FORM_FIELD_CLASS}>
              <label htmlFor={roleId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                Роль
              </label>
              <Select
                id={roleId}
                size="lg"
                value={newUser.role}
                options={ROLE_OPTIONS}
                onValueChange={(role) => setNewUser({ ...newUser, role })}
              />
            </div>
            <div className={ADMIN_FORM_FIELD_CLASS}>
              <label htmlFor={passwordStatusId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                Статус пароля
              </label>
              <Select
                id={passwordStatusId}
                size="lg"
                value={newUser.passwordStatus}
                options={PASSWORD_STATUS_OPTIONS}
                onValueChange={(passwordStatus) =>
                  setNewUser({
                    ...newUser,
                    passwordStatus: passwordStatus as AdminUserRecord['passwordStatus'],
                  })
                }
              />
            </div>
            <div className={ADMIN_FORM_FIELD_CLASS}>
              <label htmlFor={passwordId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                Пароль
              </label>
              <Input
                id={passwordId}
                appearance="outline"
                size="lg"
                fullWidth
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
              />
            </div>
            <div className={ADMIN_FORM_FIELD_CLASS}>
              <label htmlFor={confirmId} className={ADMIN_FORM_FIELD_LABEL_CLASS}>
                Подтверждение пароля
              </label>
              <Input
                id={confirmId}
                appearance="outline"
                size="lg"
                fullWidth
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </div>
          </div>
        }
        confirmLabel="Добавить"
        cancelLabel="Отмена"
        onConfirm={async () => {
          if (!newUser.organization.trim() || !newUser.email.trim()) {
            toast({ appearance: 'warning', title: 'Заполните организацию и email' });
            return;
          }

          if (newPassword || confirmPassword) {
            if (newPassword.length < 8) {
              toast({ appearance: 'warning', title: 'Пароль: минимум 8 символов' });
              return;
            }
            if (newPassword !== confirmPassword) {
              toast({ appearance: 'warning', title: 'Пароли не совпадают' });
              return;
            }
          }

          try {
            await persistUser(
              {
                ...newUser,
                organization: newUser.organization.trim(),
                email: newUser.email.trim(),
              },
              newPassword || undefined,
            );
            toast({ appearance: 'success', title: 'Пользователь добавлен' });
            closeModal();
          } catch (error) {
            toast({
              appearance: 'danger',
              title: 'Не удалось добавить пользователя',
              description: error instanceof Error ? error.message : undefined,
            });
          }
        }}
        onCancel={closeModal}
        onClose={closeModal}
      />
    </section>
  );
};

AdminUsersWorkspaceBlock.displayName = 'AdminUsersWorkspaceBlock';
