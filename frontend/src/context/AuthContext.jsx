import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { getToken, getStoredUser, saveSession, clearSession } from '../utils/session';
import * as authApi from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getToken());
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() : null));
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const login = useCallback(async (identifier, password) => {
    const data = await authApi.login({ identifier, password });
    saveSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setToken(null);
    setUser(null);
    queryClient.clear(); // remove cached employee data so nothing is shown after logout
    navigate('/login', { replace: true });
  }, [navigate, queryClient]);

  // Re-check on each render path that uses it, so an expired token logs the user out
  const isAuthenticated = Boolean(token && getToken());

  const value = useMemo(() => ({ token, user, isAuthenticated, login, logout }), [token, user, isAuthenticated, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
