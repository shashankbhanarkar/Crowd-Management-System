import { createContext, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { fetchSite, fetchSites } from '../services/siteService';

export const SiteContext = createContext(null);

// Loads the sites right after authentication and exposes the REAL site id returned by the backend.
export function SiteProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [chosenId, setChosenId] = useState(null);
  const [dateKey, setDateKey] = useState(null); // null = today; otherwise 'YYYY-MM-DD' in the site's timezone

  const sitesQuery = useQuery({ queryKey: ['sites'], queryFn: fetchSites, enabled: isAuthenticated, staleTime: 5 * 60_000 });
  const sites = useMemo(() => sitesQuery.data ?? [], [sitesQuery.data]);

  // Default to the first returned site; fall back if the chosen one disappears.
  const siteId = sites.some((s) => s.id === chosenId) ? chosenId : sites[0]?.id ?? null;
  const listed = sites.find((s) => s.id === siteId) ?? null;

  // GET /api/sites/{id}: full site record. Analytics do not wait for it (list data is enough).
  const detailQuery = useQuery({ queryKey: ['site', siteId], queryFn: () => fetchSite(siteId), enabled: Boolean(siteId), staleTime: 5 * 60_000 });
  const site = detailQuery.data ?? listed;
  const timezone = listed?.timezone ?? detailQuery.data?.timezone ?? null;

  const value = useMemo(
    () => ({
      sites, siteId, site, timezone, setSiteId: setChosenId,
      dateKey, setDateKey, isToday: dateKey === null,
      isLoading: isAuthenticated && sitesQuery.isPending,
      error: sitesQuery.error,
      refetch: sitesQuery.refetch,
    }),
    [sites, siteId, site, timezone, dateKey, isAuthenticated, sitesQuery.isPending, sitesQuery.error, sitesQuery.refetch],
  );
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
