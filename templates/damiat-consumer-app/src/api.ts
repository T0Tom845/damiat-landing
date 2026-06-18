/** API base — в dev Vite проксирует /api на services/damiat-api (:3001). */

export function getApiBase(): string {
  const base = import.meta.env.VITE_DAMIAT_API_BASE ?? '/api';
  return base.replace(/\/$/, '');
}

export function getPriceApiUrl(): string | undefined {
  const url = import.meta.env.VITE_DAMIAT_PRICE_API_URL;
  return typeof url === 'string' && url.trim() ? url.trim() : `${getApiBase()}/prices/potato`;
}

export function getContactApiUrl(): string {
  return `${getApiBase()}/contact`;
}
