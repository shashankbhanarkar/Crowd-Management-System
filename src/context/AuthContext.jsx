import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as authService from '../services/authService';
import { setUnauthorizedHandler, tokenStore } from '../services/apiClient';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => tokenStore.get());

  const logout = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    queryClient.clear(); // drop cached data belonging to the previous session
  }, [queryClient]);

  const login = useCallback(async (credentials) => {
    const newToken = await authService.login(credentials);
    tokenStore.set(newToken);
    setToken(newToken);
  }, []);

  // Any 401 from a protected call ends the session; ProtectedRoute then redirects to /login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
      toast.error('Session expired. Please sign in again.', { id: 'session-expired' });
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const value = useMemo(
    () => ({ token, isAuthenticated: Boolean(token), login, logout }),
    [token, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
