import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { toAdminUserDto, toApiRole, toRoleLabel } from './user-dto.js';

describe('user-dto', () => {
  it('maps API roles to UI labels', () => {
    assert.equal(toRoleLabel('admin'), 'Администратор');
    assert.equal(toRoleLabel('manager'), 'Менеджер');
    assert.equal(toRoleLabel('user'), 'Оператор');
  });

  it('maps UI labels to API roles', () => {
    assert.equal(toApiRole('Администратор'), 'admin');
    assert.equal(toApiRole('Менеджер'), 'manager');
    assert.equal(toApiRole('Оператор'), 'user');
  });

  it('maps DB record to admin API shape', () => {
    const dto = toAdminUserDto({
      id: 'user-1',
      name: 'ООО «Агро холдинг»',
      email: 'ops@agro-holding.example',
      emailVerified: true,
      image: null,
      createdAt: new Date('2026-06-01T00:00:00.000Z'),
      updatedAt: new Date('2026-06-01T00:00:00.000Z'),
      role: 'user',
      banned: false,
      banReason: null,
      banExpires: null,
      organization: 'ООО «Агро холдинг»',
      passwordStatus: 'active',
      lastLoginAt: new Date('2026-06-09T12:00:00.000Z'),
    });

    assert.equal(dto.id, 'user-1');
    assert.equal(dto.organization, 'ООО «Агро холдинг»');
    assert.equal(dto.email, 'ops@agro-holding.example');
    assert.equal(dto.role, 'Оператор');
    assert.equal(dto.passwordStatus, 'active');
    assert.equal(dto.lastLogin, '2026-06-09');
  });
});
