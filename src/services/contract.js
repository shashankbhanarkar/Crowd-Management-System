import { assertEpochMs } from "../utils/dates.js";

// ---------------------------------------------------------------- helpers
// Return the first defined, non-null property of `obj` from a list of candidate keys.
const pick = (obj, keys) => {
  if (!obj || typeof obj !== "object") return undefined;
  for (const k of keys)
    if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  return undefined;
};
// Accept numbers and numeric strings, otherwise undefined.
const num = (v) => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)))
    return Number(v);
  return undefined;
};
// Many APIs wrap payloads as { data: ... }. Unwrap once if so.
const unwrap = (d) => pick(d, ["data", "result", "results"]) ?? d;

// ---------------------------------------------------------------- auth
// CONFIRM: header scheme. Bearer is the common default.
export const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

// CONFIRM: login request body field names.
export const buildLoginPayload = ({ identifier, password }) => ({
  email: identifier,
  password,
});

// CONFIRM: where the token lives in the login response.
export const parseLoginResponse = (data) => {
  const token =
    pick(data, ["token", "accessToken", "access_token", "jwt"]) ??
    pick(unwrap(data), ["token", "accessToken", "access_token", "jwt"]);
  if (typeof token !== "string" || !token) {
    // Fail loudly (without printing the response, which may contain secrets).
    throw new Error(
      "Login succeeded but no token was found in the response. Update parseLoginResponse() in src/services/contract.js to match Swagger.",
    );
  }
  return token;
};

// ---------------------------------------------------------------- sites
// GET /api/sites and GET /api/sites/{id}. The site id returned here is what every analytics call uses.
// CONFIRM: field names (siteId / id, timezone, zones).
export const parseSite = (raw) => {
  const body = unwrap(raw);
  const id = pick(body, ["siteId", "id", "_id"]);
  return {
    id: id === undefined ? undefined : String(id),
    name:
      pick(body, ["name", "siteName"]) ??
      (id === undefined ? undefined : String(id)),
    timezone: pick(body, ["timezone", "timeZone", "tz"]) ?? null,
    city: pick(body, ["city"]) ?? null,
    country: pick(body, ["country"]) ?? null,
    zones: Array.isArray(body?.zones) ? body.zones : [],
  };
};
export const parseSites = (data) => {
  const body = unwrap(data);
  const rows = Array.isArray(body)
    ? body
    : (pick(body, ["sites", "items"]) ?? []);
  return (Array.isArray(rows) ? rows : [])
    .map(parseSite)
    .filter((s) => s.id !== undefined);
};

// ---------------------------------------------------------------- analytics requests
// Timestamps: fromUtc / toUtc are epoch MILLISECONDS (see utils/dates.js).
// Each endpoint has its OWN builder because the Swagger schemas are not guaranteed to be identical.
// CONFIRM each one against its Swagger schema (required fields, extra fields, names).
const withRange = (siteId, range) => ({
  siteId,
  fromUtc: assertEpochMs(range.fromUtc, "fromUtc"),
  toUtc: assertEpochMs(range.toUtc, "toUtc"),
});
export const buildFootfallPayload = ({ siteId, range }) =>
  withRange(siteId, range);
export const buildDwellPayload = ({ siteId, range }) =>
  withRange(siteId, range);
export const buildOccupancyPayload = ({ siteId, range }) =>
  withRange(siteId, range);
export const buildDemographicsPayload = ({ siteId, range }) =>
  withRange(siteId, range);
// CONFIRM: pagination field names (page index base, page size name).
export const buildEntriesPayload = ({ siteId, range, page, pageSize }) => ({
  ...withRange(siteId, range),
  page,
  pageSize,
});

// ---------------------------------------------------------------- KPI responses
// CONFIRM: value keys, and the key + unit (percent?) of the comparison value.
const parseMetric = (data, valueKeys) => {
  const body = unwrap(data);
  return {
    value: num(body) ?? num(pick(body, valueKeys)) ?? null,
    change:
      num(
        pick(body, [
          "percentChange",
          "changePercent",
          "comparison",
          "change",
          "delta",
        ]),
      ) ?? null,
  };
};
export const parseDwell = (data) =>
  parseMetric(data, [
    "avgDwellMinutes",
    "averageDwellMinutes",
    "averageDwell",
    "avgDwell",
    "dwellMinutes",
    "dwell",
    "value",
  ]);
export const parseFootfall = (data) =>
  parseMetric(data, ["footfall", "count", "total", "value"]);

// ---------------------------------------------------------------- time-series responses
const seriesRows = (data) => {
  const body = unwrap(data);
  if (Array.isArray(body)) return body;
  const rows = pick(body, [
    "buckets",
    "series",
    "points",
    "timeseries",
    "items",
  ]);
  return Array.isArray(rows) ? rows : [];
};
// const rowTime = (r) => pick(r, ['time', 'timestamp', 'ts', 'localTime', 'bucket']);

const rowTime = (r) =>
  pick(r, ["utc", "time", "timestamp", "ts", "localTime", "local", "bucket"]);

// CONFIRM: occupancy point keys.
export const parseOccupancySeries = (data) =>
  seriesRows(data)
    .map((r) => ({
      time: rowTime(r),
      occupancy: num(pick(r, ["occupancy", "count", "value", "avg"])),
    }))
    .filter((p) => p.time !== undefined && p.occupancy !== undefined);

// CONFIRM: demographic point keys (male / female only - no other categories are invented).
export const parseDemographicsSeries = (data) =>
  seriesRows(data)
    .map((r) => ({
      time: rowTime(r),
      male: num(pick(r, ["male", "Male", "maleCount"])) ?? null,
      female: num(pick(r, ["female", "Female", "femaleCount"])) ?? null,
    }))
    .filter(
      (p) => p.time !== undefined && (p.male !== null || p.female !== null),
    );

// ---------------------------------------------------------------- entries response
// CONFIRM: record keys and pagination metadata keys.
export const parseEntries = (data) => {
  const inner = unwrap(data);
  const rows = Array.isArray(inner)
    ? inner
    : (pick(inner, ["records", "items", "entries", "rows", "data"]) ?? []);
  const meta = (keys) => num(pick(data, keys)) ?? num(pick(inner, keys));
  return {
    records: (Array.isArray(rows) ? rows : []).map((r, i) => ({
      id: pick(r, ["id", "_id", "visitId"]) ?? `row-${i}`,
      name: pick(r, ["name", "visitorName", "personName", "fullName"]),
      gender: pick(r, ["gender", "sex"]),
      entryTime: pick(r, ["entryTime", "entryUtc", "entryLocal", "entry", "entryAt", "inTime"]),
      exitTime: pick(r, ["exitTime", "exitUtc", "exitLocal", "exit", "exitAt", "outTime"]),
      dwell: pick(r, ["dwellTime", "dwell", "dwellMinutes"]),
      action: pick(r, ["action", "type", "event"]),
      zone: pick(r, ["zone", "zoneName", "zoneId"]),
      site: pick(r, ["site", "siteName", "siteId"]),
      severity: pick(r, ["severity", "level", "alertLevel"]),
      // Optional: only used when the backend really sends an image URL; otherwise the UI shows initials.
      avatar: [
        pick(r, [
          "avatar",
          "avatarUrl",
          "photo",
          "photoUrl",
          "imageUrl",
          "image",
          "profileImage",
          "picture",
          "profilePic",
        ]),
      ].find((v) => typeof v === "string" && v),
    })),
    total: meta(["total", "totalRecords", "totalCount", "count"]) ?? null,
    totalPages: meta(["totalPages", "pages"]) ?? null,
  };
};

// ---------------------------------------------------------------- socket payloads
// CONFIRM: `live_occupancy` payload shape (a zone/floor object or a bare number).
export const parseLiveOccupancy = (payload) =>
  num(payload) ??
  num(
    pick(payload, [
      "occupancy",
      "count",
      "liveOccupancy",
      "currentOccupancy",
      "value",
    ]),
  ) ??
  null;

// CONFIRM: `alert` payload keys. Spec says: action type, zone, site, severity.
export const parseAlert = (payload) => ({
  id: pick(payload, ["id", "alertId", "eventId", "visitId"]),
  name: pick(payload, ["name", "visitorName", "personName", "fullName", "person"]),
  action: pick(payload, ["action", "type", "event"]),
  zone: pick(payload, ["zone", "zoneName", "zoneId"]),
  site: pick(payload, ["site", "siteName", "siteId"]),
  severity: pick(payload, ["severity", "level"]),
  occurredAt: pick(payload, ["timestamp", "time", "occurredAt", "createdAt", "utc", "date"]),
});

// Site the socket payload refers to, if it names one (used to ignore other sites' events).
export const parseEventSiteId = (payload) => {
  const id = pick(payload, ["siteId"]);
  return id === undefined ? null : String(id);
};
