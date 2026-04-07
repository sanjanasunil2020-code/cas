import { createContext, useContext, useState, useCallback } from 'react';
import { authAPI } from '../api/index';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('canteen_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('canteen_token'));

  const persistSession = (userData, jwtToken) => {
    localStorage.setItem('canteen_user', JSON.stringify(userData));
    localStorage.setItem('canteen_token', jwtToken);
    setUser(userData);
    setToken(jwtToken);
  };

  const register = useCallback(async ({ firstName, lastName, email, password }) => {
    const data = await authAPI.register({ firstName, lastName, email, password });
    persistSession(data.user, data.token);
    return data;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await authAPI.login({ email, password });
    persistSession(data.user, data.token);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('canteen_user');
    localStorage.removeItem('canteen_token');
    setUser(null);
    setToken(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, register, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
