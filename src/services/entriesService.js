import { apiClient } from './apiClient';
import { buildEntriesPayload, parseEntries } from './contract';
import { ENTRIES_PAGE_SIZE } from '../utils/constants';
import { dayRangeUtc } from '../utils/dates';

// Server-side pagination: only the requested page is ever fetched.
export const fetchEntries = async ({ siteId, timezone, dateKey, page }) => {
  const payload = buildEntriesPayload({ siteId, range: dayRangeUtc(timezone, dateKey), page, pageSize: ENTRIES_PAGE_SIZE });
  const { data } = await apiClient.post('/api/analytics/entry-exit', payload);
  return parseEntries(data);
};
