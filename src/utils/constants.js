export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://hiring-dev.internal.kloudspot.com';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '';

export const TOKEN_KEY = 'cms.auth.token';

export const ENTRIES_PAGE_SIZE =
  Number(import.meta.env.VITE_ENTRIES_PAGE_SIZE) || 11;
export const DWELL_UNIT = 'minutes';

export const SOCKET_EVENTS = { ALERT: 'alert', LIVE_OCCUPANCY: 'live_occupancy' };
