import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { userService } from '../services/userService.js';
import { storage } from '../utils/storage.js';
import { ROLES } from '../utils/constants.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storage.getUser());
  const [token, setToken] = useState(() => storage.getToken());

  const persist = useCallback((newToken, newUser) => {
    storage.setToken(newToken);
    storage.setUser(newUser);
    setToken(newToken);
    setUser(newUser);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { token: t, user: u } = await userService.login(credentials);
      persist(t, u);
      return u;
    },
    [persist]
  );

  const register = useCallback(
    async (payload) => {
      const { token: t, user: u } = await userService.register(payload);
      persist(t, u);
      return u;
    },
    [persist]
  );

  const logout = useCallback(async () => {
    try {
      await userService.logout();
    } catch {
      /* stateless endpoint — ignore failures */
    }
    storage.clearSession();
    setToken(null);
    setUser(null);
  }, []);

  /** PUT /user/profile returns {id, email, country} — merge into stored user. */
  const updateProfile = useCallback(
    async (payload) => {
      const updated = await userService.updateProfile(payload);
      if (updated) {
        const merged = { ...(user || {}), ...updated };
        storage.setUser(merged);
        setUser(merged);
        return merged;
      }
      return null;
    },
    [user]
  );

  const isAdmin = user?.role === ROLES.ADMIN;

  const value = useMemo(
    () => ({ user, token, isAuthenticated: Boolean(token && user), isAdmin, login, register, logout, updateProfile }),
    [user, token, isAdmin, login, register, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
