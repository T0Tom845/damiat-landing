import type { PasswordStatus } from '../types/user.js';

export function canSignInWithPasswordStatus(status: PasswordStatus): boolean {
  return status === 'active';
}

export function passwordSignInBlockedMessage(status: PasswordStatus): string {
  if (status === 'expired') {
    return 'Срок действия пароля истёк. Обратитесь к администратору.';
  }
  return 'Пароль ожидает активации. Обратитесь к администратору.';
}
