// Live API check against the staging backend, using the SAME payload builders and parsers as the app.
//   CMS_USER='you@example.com' CMS_PASS='...' npm run verify:api
// Prints status codes and response KEY NAMES only. Never prints credentials or the token.
import {
  authHeader,
  buildDemographicsPayload,
  buildDwellPayload,
  buildEntriesPayload,
  buildFootfallPayload,
  buildLoginPayload,
  buildOccupancyPayload,
  parseDemographicsSeries,
  parseDwell,
  parseEntries,
  parseFootfall,
  parseLoginResponse,
  parseOccupancySeries,
  parseSites,
} from "../src/services/contract.js";
import { todayRangeUtc } from "../src/utils/dates.js";

const BASE =
  process.env.VITE_API_BASE_URL || "https://hiring-dev.internal.kloudspot.com";
const { CMS_USER, CMS_PASS } = process.env;
if (!CMS_USER || !CMS_PASS) {
  console.error("Set CMS_USER and CMS_PASS environment variables first.");
  process.exit(1);
}

let failures = 0;
const keysOf = (v) =>
  Array.isArray(v)
    ? `array(${v.length}) item keys: [${Object.keys(v[0] ?? {})}]`
    : v && typeof v === "object"
      ? `keys: [${Object.keys(v)}]`
      : typeof v;

async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? authHeader(token) : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    /* non-JSON body */
  }
  return { status: res.status, json, text };
}

function report(name, r, params, parsedOk, parsedInfo) {
  const ok = r.status >= 200 && r.status < 300 && parsedOk;
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}  HTTP ${r.status}`);
  if (params) console.log(`      request fields: ${params}`);
  if (r.status >= 300)
    console.log(`      backend said: ${String(r.text).slice(0, 200)}`);
  else {
    console.log(`      response ${keysOf(r.json)}`);
    console.log(
      `      parsed: ${parsedInfo}${parsedOk ? "" : "   <-- PARSER MISMATCH: adjust src/services/contract.js"}`,
    );

    // Debug actual analytics bucket structure
    if (
      Array.isArray(r.json?.buckets) &&
      (name.includes("occupancy") || name.includes("demographics"))
    ) {
      console.log(`      bucket count: ${r.json.buckets.length}`);

      if (r.json.buckets.length > 0) {
        console.log("      first bucket keys:", Object.keys(r.json.buckets[0]));

        console.log(
          "      first bucket sample:",
          JSON.stringify(r.json.buckets[0], null, 2),
        );
      }
    }
  }
}

// 1. login (response body is never printed - it contains the token)
const login = await call(
  "POST",
  "/api/auth/login",
  buildLoginPayload({ identifier: CMS_USER, password: CMS_PASS }),
);
let token = null;
try {
  token = parseLoginResponse(login.json);
} catch {
  /* reported below */
}
report(
  "POST /api/auth/login",
  { status: login.status, json: undefined, text: "" },
  null,
  Boolean(token),
  token ? "token found" : "token NOT found",
);
if (!token) process.exit(1);

// 2. sites
const sitesRes = await call("GET", "/api/sites", null, token);
const sites = parseSites(sitesRes.json);
report(
  "GET /api/sites",
  sitesRes,
  null,
  sites.length > 0,
  `${sites.length} site(s), first id present: ${Boolean(sites[0]?.id)}, timezone: ${sites[0]?.timezone ?? "none"}`,
);
if (!sites.length) process.exit(1);
const { id: siteId, timezone } = sites[0];

const siteRes = await call(
  "GET",
  `/api/sites/${encodeURIComponent(siteId)}`,
  null,
  token,
);
report("GET /api/sites/{id}", siteRes, null, siteRes.status < 300, "");

// 3. analytics (each endpoint has its own payload builder)
const range = todayRangeUtc(timezone);
console.log(`range (epoch ms): ${range.fromUtc} -> ${range.toUtc}`);
const cases = [
  [
    "POST /api/analytics/footfall",
    "/api/analytics/footfall",
    buildFootfallPayload({ siteId, range }),
    (d) => parseFootfall(d),
    (p) => p.value !== null,
  ],
  [
    "POST /api/analytics/dwell",
    "/api/analytics/dwell",
    buildDwellPayload({ siteId, range }),
    (d) => parseDwell(d),
    (p) => p.value !== null,
  ],
  [
    "POST /api/analytics/occupancy",
    "/api/analytics/occupancy",
    buildOccupancyPayload({ siteId, range }),
    (d) => parseOccupancySeries(d),
    (p) => p.length > 0,
  ],
  [
    "POST /api/analytics/demographics",
    "/api/analytics/demographics",
    buildDemographicsPayload({ siteId, range }),
    (d) => parseDemographicsSeries(d),
    (p) => p.length > 0,
  ],
  [
    "POST /api/analytics/entry-exit",
    "/api/analytics/entry-exit",
    buildEntriesPayload({ siteId, range, page: 1, pageSize: 10 }),
    (d) => parseEntries(d),
    (p) => p.records.length > 0,
  ],
];
for (const [name, path, payload, parse, good] of cases) {
  const r = await call("POST", path, payload, token);
  const parsed = r.status < 300 ? parse(r.json) : null;
  const info =
    parsed === null
      ? ""
      : Array.isArray(parsed)
        ? `${parsed.length} point(s)`
        : parsed.records
          ? `${parsed.records.length} record(s), total=${parsed.total}, totalPages=${parsed.totalPages}`
          : JSON.stringify(parsed);
  report(
    name,
    r,
    Object.keys(payload).join(", "),
    parsed !== null && good(parsed),
    info,
  );
}
console.log(
  failures ? `\n${failures} check(s) failed.` : "\nAll checks passed.",
);
process.exit(failures ? 1 : 0);
