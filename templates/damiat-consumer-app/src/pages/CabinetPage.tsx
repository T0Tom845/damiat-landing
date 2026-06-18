import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { DamiatCabinetPage } from '../../../../blocks/marketing/DamiatCabinetPage';
import { damiatCabinetArgs } from '../../../../blocks/marketing/damiatCabinetFixtures';
import { useAuth } from '../auth/AuthContext';

export function CabinetPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const userLabel = user?.organization ?? user?.name ?? damiatCabinetArgs.userLabel;

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/', { replace: true });
  }, [logout, navigate]);

  return (
    <DamiatCabinetPage
      {...damiatCabinetArgs}
      userLabel={userLabel}
      onLogout={handleLogout}
      className="min-h-screen"
    />
  );
}
