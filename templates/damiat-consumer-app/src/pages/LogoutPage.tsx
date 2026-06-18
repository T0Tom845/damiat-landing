import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function LogoutPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        await logout();
      } finally {
        if (!cancelled) {
          navigate('/', { replace: true });
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [logout, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-surface-0)] text-style-body text-[var(--color-text-secondary)]">
      Выход…
    </div>
  );
}
