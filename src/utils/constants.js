// Environment-based configuration. Nothing environment specific is hardcoded in components.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://hiring-dev.internal.kloudspot.com';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '';

export const TOKEN_KEY = 'cms.auth.token';

// ASSUMPTION (confirm in Swagger): page size sent to the entry-exit endpoint.
export const ENTRIES_PAGE_SIZE =
  Number(import.meta.env.VITE_ENTRIES_PAGE_SIZE) || 11;
// ASSUMPTION (confirm in Swagger): unit of dwell-time values: 'minutes' | 'seconds' | 'ms'.
export const DWELL_UNIT = 'minutes';

export const SOCKET_EVENTS = { ALERT: 'alert', LIVE_OCCUPANCY: 'live_occupancy' };
