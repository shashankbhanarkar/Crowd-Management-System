// All backend timestamps are UTC epoch MILLISECONDS - never seconds, never formatted strings.
// Every date sent to the API must go through this file.

export const toEpochMs = (value) => {
  const ms = value instanceof Date ? value.getTime() : Number(value);
  if (!Number.isFinite(ms)) throw new Error('Invalid date value');
  return Math.trunc(ms);
};

// Guard against Unix SECONDS (~1.7e9) sneaking in: any real ms timestamp after 2001 is >= 1e12.
export const assertEpochMs = (ms, name) => {
  if (!Number.isInteger(ms) || ms < 1e12) throw new Error(`${name} must be an integer epoch-milliseconds value`);
  return ms;
};

// Wall-clock time in `timeZone` for the instant `ms`, expressed as "UTC ms of that wall clock".
const wallClockMs = (ms, timeZone) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(ms);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
};

// Real UTC ms of 00:00 on calendar day (y, month0, d) in `timeZone` (browser timezone as fallback).
// The offset is recomputed at the candidate instant so daylight-saving changes are handled.
const zonedMidnightMs = (y, month0, d, timeZone) => {
  try {
    if (!timeZone) throw new Error('no timezone');
    const wall = Date.UTC(y, month0, d);
    const offsetAt = (ms) => wallClockMs(ms, timeZone) - Math.floor(ms / 1000) * 1000;
    const guess = wall - offsetAt(wall);
    return toEpochMs(wall - offsetAt(guess));
  } catch {
    return toEpochMs(new Date(y, month0, d).getTime());
  }
};

// "YYYY-MM-DD" for `nowMs` in the site's timezone (browser timezone as fallback).
export const todayKey = (timeZone, nowMs = Date.now()) => {
  const fmt = (tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(nowMs);
  try { return fmt(timeZone || undefined); } catch { return fmt(undefined); }
};

const parseKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return { y, month0: m - 1, d };
};

// Start of "today" (00:00) in the site's timezone, as UTC epoch ms.
export const startOfDayMs = (timeZone, nowMs = Date.now()) => {
  const { y, month0, d } = parseKey(todayKey(timeZone, nowMs));
  return zonedMidnightMs(y, month0, d, timeZone);
};

// { fromUtc, toUtc } for "today so far" in the site's timezone.
export const todayRangeUtc = (timeZone, nowMs = Date.now()) => ({
  fromUtc: startOfDayMs(timeZone, nowMs),
  toUtc: toEpochMs(nowMs),
});

// Range for the day picked in the date filter. No key (or today's key) = today so far;
// a past day = that whole calendar day in the site's timezone.
export const dayRangeUtc = (timeZone, dateKey, nowMs = Date.now()) => {
  if (!dateKey || dateKey === todayKey(timeZone, nowMs)) return todayRangeUtc(timeZone, nowMs);
  const { y, month0, d } = parseKey(dateKey);
  return {
    fromUtc: zonedMidnightMs(y, month0, d, timeZone),
    toUtc: zonedMidnightMs(y, month0, d + 1, timeZone) - 1,
  };
};
