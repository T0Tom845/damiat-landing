import React, { useCallback, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { DamiatLoginPage } from '../../../../blocks/marketing/DamiatLoginPage';
import { damiatLoginContent } from '../../../../blocks/marketing/damiatLoginFixtures';
import { useAuth } from '../auth/AuthContext';
import type { UserRole } from '../auth/types';

function defaultRedirectForRole(role: UserRole): string {
  return role === 'admin' ? '/admin' : '/cabinet';
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, isAuthenticated, user } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectParam = searchParams.get('redirect');

  React.useEffect(() => {
    if (!isAuthenticated || !user) return;
    const target = redirectParam ?? defaultRedirectForRole(user.role);
    navigate(target, { replace: true });
  }, [isAuthenticated, user, redirectParam, navigate]);

  const handleSubmit = useCallback(
    async (values: { username: string; password: string; rememberMe: boolean }) => {
      setErrorMessage(undefined);
      setIsSubmitting(true);

      try {
        const loggedInUser = await login(values.username, values.password);
        const target = redirectParam ?? defaultRedirectForRole(loggedInUser.role);
        navigate(target, { replace: true });
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'Неверный логин или пароль');
      } finally {
        setIsSubmitting(false);
      }
    },
    [login, navigate, redirectParam],
  );

  return (
    <DamiatLoginPage
      {...damiatLoginContent}
      labels={{
        ...damiatLoginContent.labels,
        username: 'Email',
      }}
      errorMessage={errorMessage}
      submitLabel={isSubmitting ? 'Вход…' : damiatLoginContent.submitLabel}
      onSubmit={handleSubmit}
    />
  );
}
