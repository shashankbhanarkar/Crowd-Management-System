import { DWELL_UNIT } from './constants';

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const pad = (n) => String(n).padStart(2, '0');
const toDate = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};
// Only pass a timezone to Intl if it is valid (an invalid one would throw).
const validTz = (tz) => {
  if (!tz) return undefined;
  try { new Intl.DateTimeFormat(undefined, { timeZone: tz }); return tz; } catch { return undefined; }
};

export const formatNumber = (v) => (isNum(v) ? new Intl.NumberFormat().format(Math.round(v)) : '—');

export const formatDateTime = (v, tz) => {
  if (v === null || v === undefined || v === '') return '—';
  const d = toDate(v);
  return d ? d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short', timeZone: validTz(tz) }) : String(v);
};

// Chart x-axis tick: "8:00", "16:30" (24h, no leading zero) in the site's timezone.
export const formatAxisTime = (v, tz) => {
  const d = toDate(v);
  if (!d) return String(v ?? '');
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: validTz(tz) }).replace(/^0/, '');
};

// Table cell: "11:05 AM", or "--" when there is no value (e.g. visitor has not exited yet).
export const formatClock = (v, tz) => {
  if (v === null || v === undefined || v === '') return '--';
  const d = toDate(v);
  return d ? d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: validTz(tz) }) : String(v);
};

const toMinutes = (v, unit) => {
  const n = Number(v);
  if (v === null || v === undefined || v === '' || !Number.isFinite(n)) return null;
  return unit === 'ms' ? n / 60000 : unit === 'seconds' ? n / 60 : n;
};

// Table dwell cell: "HH:MM" (e.g. 00:20), or "--".
export const formatDwellClock = (v, unit = DWELL_UNIT) => {
  const m = toMinutes(v, unit);
  if (m === null) return '--';
  const total = Math.round(m);
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
};

// KPI dwell: "08min 30sec" (prefixed with hours when >= 1h), or "—".
export const formatDwellKpi = (v, unit = DWELL_UNIT) => {
  const m = toMinutes(v, unit);
  if (m === null) return '—';
  const totalSec = Math.round(m * 60);
  const h = Math.floor(totalSec / 3600);
  const min = Math.floor((totalSec % 3600) / 60);
  const sec = totalSec % 60;
  return `${h ? `${h}h ` : ''}${pad(min)}min ${pad(sec)}sec`;
};

export const capitalize = (s) => (typeof s === 'string' && s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : '--');

export const initials = (name) =>
  String(name ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';

// One-line description of a failed request for the UI: "HTTP 400 · POST /api/x · params: siteId, fromUtc".
export const formatErrorDetails = (d) => {
  if (!d) return '';
  return [
    d.status ? `HTTP ${d.status}` : 'No response',
    [d.method, d.endpoint].filter(Boolean).join(' '),
    d.params?.length ? `params: ${d.params.join(', ')}` : '',
  ].filter(Boolean).join(' · ');
};
