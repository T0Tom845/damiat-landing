import { createAuthClient } from 'better-auth/react';
import { adminClient } from 'better-auth/client/plugins';

function getAuthBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_DAMIAT_APP_ORIGIN;
  if (typeof fromEnv === 'string' && fromEnv.trim()) {
    return fromEnv.trim().replace(/\/$/, '');
  }
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return 'http://127.0.0.1:5175';
}

export const authClient = createAuthClient({
  baseURL: getAuthBaseUrl(),
  plugins: [adminClient()],
  fetchOptions: {
    credentials: 'include',
  },
});
