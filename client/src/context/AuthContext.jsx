import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getMeApi, loginApi, logoutApi, registerApi } from '../api/auth.api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    try {
      const res = await getMeApi();
      setUser(res.data?.data?.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (credentials) => {
    const res = await loginApi(credentials);
    const loggedInUser = res.data?.data?.user;
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (formData) => {
    const res = await registerApi(formData);
    const newUser = res.data?.data?.user;
    setUser(newUser);
    return newUser;
  };

  const logout = async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
