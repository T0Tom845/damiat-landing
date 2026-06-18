import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
} from 'react';
import { authClient } from './authClient';
import { mapSessionUser } from './mapSessionUser';
import type { AuthUser } from './types';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, refetch } = authClient.useSession();
  const user = mapSessionUser(session);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authClient.signIn.email({
      email: email.trim().toLowerCase(),
      password,
    });

    if (result.error) {
      throw new Error(result.error.message ?? 'Неверный логин или пароль');
    }

    const session = await authClient.getSession();
    const mapped = mapSessionUser(session.data);
    if (!mapped) {
      throw new Error('Не удалось получить сессию после входа');
    }

    await refetch();
    return mapped;
  }, [refetch]);

  const logout = useCallback(async () => {
    const result = await authClient.signOut();
    if (result.error) {
      throw new Error(result.error.message ?? 'Не удалось выйти');
    }
    await refetch();
  }, [refetch]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading: isPending,
      isAuthenticated: user !== null,
      login,
      logout,
    }),
    [user, isPending, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
