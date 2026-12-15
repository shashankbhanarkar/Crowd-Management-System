import { apiClient } from './apiClient';
import { parseSite, parseSites } from './contract';

// GET /api/sites
export const fetchSites = async () => parseSites((await apiClient.get('/api/sites')).data);

// GET /api/sites/{id}
export const fetchSite = async (id) =>
  parseSite((await apiClient.get(`/api/sites/${encodeURIComponent(id)}`)).data);
