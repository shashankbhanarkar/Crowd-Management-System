import { useQuery } from '@tanstack/react-query';
import {
  fetchDemographicsSeries,
  fetchDwell,
  fetchFootfall,
  fetchOccupancySeries,
} from '../services/dashboardService';
import { useSite } from './useSite';

// Each widget has its own query, so one failing endpoint never breaks the others.
// Queries wait for the real site id from GET /api/sites and refetch when the site changes.
const useAnalytics = (name, fetcher) => {
  const { siteId, timezone, dateKey } = useSite();
  return useQuery({
    queryKey: [name, siteId, timezone, dateKey],
    queryFn: () => fetcher({ siteId, timezone, dateKey }),
    enabled: Boolean(siteId),
    staleTime: 60_000,
  });
};

export const useDwell = () => useAnalytics('dwell', fetchDwell);
export const useFootfall = () => useAnalytics('footfall', fetchFootfall);
export const useOccupancySeries = () => useAnalytics('occupancy', fetchOccupancySeries);
export const useDemographics = () => useAnalytics('demographics', fetchDemographicsSeries);
