import { apiClient } from './apiClient';
import {
  buildDemographicsPayload,
  buildDwellPayload,
  buildFootfallPayload,
  buildOccupancyPayload,
  parseDemographicsSeries,
  parseDwell,
  parseFootfall,
  parseOccupancySeries,
} from './contract';
import { dayRangeUtc } from '../utils/dates';

// Read-only aggregates of historical simulator data. They never emit live events (that is Socket.IO).
// `siteId` is the real id from GET /api/sites; the day (today by default) is computed in that site's timezone.
const run = async (path, payload) => (await apiClient.post(path, payload)).data;

export const fetchFootfall = async ({ siteId, timezone, dateKey }) =>
  parseFootfall(await run('/api/analytics/footfall', buildFootfallPayload({ siteId, range: dayRangeUtc(timezone, dateKey) })));
export const fetchDwell = async ({ siteId, timezone, dateKey }) =>
  parseDwell(await run('/api/analytics/dwell', buildDwellPayload({ siteId, range: dayRangeUtc(timezone, dateKey) })));
export const fetchOccupancySeries = async ({ siteId, timezone, dateKey }) =>
  parseOccupancySeries(await run('/api/analytics/occupancy', buildOccupancyPayload({ siteId, range: dayRangeUtc(timezone, dateKey) })));
export const fetchDemographicsSeries = async ({ siteId, timezone, dateKey }) =>
  parseDemographicsSeries(await run('/api/analytics/demographics', buildDemographicsPayload({ siteId, range: dayRangeUtc(timezone, dateKey) })));
