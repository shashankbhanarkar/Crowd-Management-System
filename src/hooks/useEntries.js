import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchEntries } from '../services/entriesService';
import { ENTRIES_PAGE_SIZE } from '../utils/constants';
import { useSite } from './useSite';

// keepPreviousData keeps the old rows on screen while the next page loads (no flicker).
export const useEntries = (page) => {
  const { siteId, timezone, dateKey } = useSite();
  return useQuery({
    queryKey: ['entries', siteId, timezone, dateKey, page, ENTRIES_PAGE_SIZE],
    queryFn: () => fetchEntries({ siteId, timezone, dateKey, page }),
    enabled: Boolean(siteId),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
};
