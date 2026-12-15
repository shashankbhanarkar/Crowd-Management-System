import axios from 'axios';
import { API_BASE_URL, TOKEN_KEY } from '../utils/constants';
import { authHeader } from './contract';

// Token lives in sessionStorage: cleared when the tab closes, never logged anywhere.
export const tokenStore = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (t) => sessionStorage.setItem(TOKEN_KEY, t),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
};

// AuthContext registers a callback here so a 401 anywhere logs the user out.
let unauthorizedHandler = null;
export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn;
};

// Backend error body -> short readable text (message / error / detail, else truncated JSON).
const bodyText = (data) => {
  if (data === null || data === undefined || data === '') return '';
  if (typeof data === 'string') return data.slice(0, 200);
  const m = data.message ?? data.error ?? data.detail;
  if (typeof m === 'string') return m.slice(0, 200);
  try { return JSON.stringify(data).slice(0, 200); } catch { return ''; }
};

// Names (never values) of the request-body fields. Login sets skipAuthRedirect, and its
// fields are credentials, so for that call nothing is reported.
const paramNames = (config) => {
  if (!config || config.skipAuthRedirect) return [];
  let body = config.data;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { return []; }
  }
  return body && typeof body === 'object' ? Object.keys(body) : [];
};

// Convert any axios failure into one Error with a `details` record:
// { status, method, endpoint, backend, params }. Tokens/credentials are never included.
const normalizeError = (err) => {
  const status = err.response?.status;
  const backend = bodyText(err.response?.data);
  let message;
  if (!err.response) message = 'Unable to reach the server. Check your connection and try again.';
  else if (status === 401) message = 'Your session is not authorised. Please sign in again.';
  else message = backend || `Request failed (HTTP ${status}).`;
  const e = new Error(message);
  e.status = status;
  e.isNetwork = !err.response;
  e.details = {
    status: status ?? null,
    method: (err.config?.method ?? '').toUpperCase(),
    endpoint: err.config?.url ?? '',
    backend,
    params: paramNames(err.config),
  };
  return e;
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) Object.assign(config.headers, authHeader(token));
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    // Login itself sets skipAuthRedirect so a wrong password is not treated as "session expired".
    if (err.response?.status === 401 && !err.config?.skipAuthRedirect) unauthorizedHandler?.();
    return Promise.reject(normalizeError(err));
  },
);
