import type { CreateAdminUserBody, PasswordStatus, UpdateAdminUserBody } from '../types/user.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isPasswordStatus(value: unknown): value is PasswordStatus {
  return value === 'active' || value === 'pending' || value === 'expired';
}

function validateEmail(email: unknown): { ok: true; value: string } | { ok: false; message: string } {
  if (typeof email !== 'string' || !email.trim()) {
    return { ok: false, message: 'Поле email обязательно' };
  }

  const normalized = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalized)) {
    return { ok: false, message: 'Некорректный email' };
  }

  return { ok: true, value: normalized };
}

function validateOrganization(
  organization: unknown,
  required: boolean,
): { ok: true; value: string } | { ok: false; message: string } {
  if (organization === undefined || organization === null) {
    if (required) {
      return { ok: false, message: 'Поле organization обязательно' };
    }
    return { ok: true, value: '' };
  }

  if (typeof organization !== 'string' || !organization.trim()) {
    return { ok: false, message: 'organization не может быть пустым' };
  }

  return { ok: true, value: organization.trim() };
}

function validateRole(role: unknown, required: boolean): { ok: true; value: string } | { ok: false; message: string } {
  if (role === undefined || role === null) {
    if (required) {
      return { ok: false, message: 'Поле role обязательно' };
    }
    return { ok: true, value: 'Оператор' };
  }

  if (typeof role !== 'string' || !role.trim()) {
    return { ok: false, message: 'role не может быть пустым' };
  }

  return { ok: true, value: role.trim() };
}

function validatePassword(
  password: unknown,
): { ok: true; value?: string } | { ok: false; message: string } {
  if (password === undefined || password === null || password === '') {
    return { ok: true, value: undefined };
  }

  if (typeof password !== 'string') {
    return { ok: false, message: 'password должен быть строкой' };
  }

  if (password.length < 8) {
    return { ok: false, message: 'password: минимум 8 символов' };
  }

  return { ok: true, value: password };
}

export function validateCreateUserBody(body: unknown): {
  ok: true;
  data: CreateAdminUserBody;
} | {
  ok: false;
  message: string;
} {
  if (!body || typeof body !== 'object') {
    return { ok: false, message: 'Ожидается JSON-объект' };
  }

  const input = body as Record<string, unknown>;
  const organization = validateOrganization(input.organization, true);
  if (!organization.ok) {
    return organization;
  }

  const email = validateEmail(input.email);
  if (!email.ok) {
    return email;
  }

  const role = validateRole(input.role, true);
  if (!role.ok) {
    return role;
  }

  const password = validatePassword(input.password);
  if (!password.ok) {
    return password;
  }

  if (input.passwordStatus !== undefined && !isPasswordStatus(input.passwordStatus)) {
    return { ok: false, message: 'passwordStatus: active, pending или expired' };
  }

  return {
    ok: true,
    data: {
      organization: organization.value,
      email: email.value,
      role: role.value,
      password: password.value,
      passwordStatus: input.passwordStatus as PasswordStatus | undefined,
    },
  };
}

export function validateUpdateUserBody(body: unknown): {
  ok: true;
  data: UpdateAdminUserBody;
} | {
  ok: false;
  message: string;
} {
  if (!body || typeof body !== 'object') {
    return { ok: false, message: 'Ожидается JSON-объект' };
  }

  const input = body as Record<string, unknown>;
  const data: UpdateAdminUserBody = {};

  if (input.organization !== undefined) {
    const organization = validateOrganization(input.organization, false);
    if (!organization.ok) {
      return organization;
    }
    data.organization = organization.value;
  }

  if (input.email !== undefined) {
    const email = validateEmail(input.email);
    if (!email.ok) {
      return email;
    }
    data.email = email.value;
  }

  if (input.role !== undefined) {
    const role = validateRole(input.role, false);
    if (!role.ok) {
      return role;
    }
    data.role = role.value;
  }

  if (input.password !== undefined) {
    const password = validatePassword(input.password);
    if (!password.ok) {
      return password;
    }
    data.password = password.value;
  }

  if (input.passwordStatus !== undefined) {
    if (!isPasswordStatus(input.passwordStatus)) {
      return { ok: false, message: 'passwordStatus: active, pending или expired' };
    }
    data.passwordStatus = input.passwordStatus;
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, message: 'Нет полей для обновления' };
  }

  return { ok: true, data };
}
