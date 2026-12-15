import { apiClient } from './apiClient';
import { buildLoginPayload, parseLoginResponse } from './contract';

// POST /api/auth/login -> returns the token string (storage is handled by AuthContext).
export const login = async (credentials) => {
  const { data } = await apiClient.post('/api/auth/login', buildLoginPayload(credentials), {
    skipAuthRedirect: true,
  });
  return parseLoginResponse(data);
};
