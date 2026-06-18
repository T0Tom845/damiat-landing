import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { UserRole } from './types';
import { useAuth } from './AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: UserRole[];
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  roles,
  redirectTo = '/login',
}: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-surface-0)] text-style-body text-[var(--color-text-secondary)]">
        Проверка сессии…
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`${redirectTo}?redirect=${encodeURIComponent(next)}`} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    if (user.role === 'user') {
      return <Navigate to="/cabinet" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
