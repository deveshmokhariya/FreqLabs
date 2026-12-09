import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((curr) => (curr && Date.now() - curr.id >= 3200 ? null : curr));
    }, 3400);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await authApi.me();
      setUser(data.user);
      return data.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    setUser(data.user);
    showToast(`Welcome back, ${data.user.username}`);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    setUser(data.user);
    showToast(`Account created as ${data.user.role === 'artist' ? 'Artist' : 'Listener'}`);
    return data.user;
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
    showToast('Signed out cleanly', 'info');
  };

  const updateUserLikes = useCallback((musicId, liked) => {
    setUser((prev) => {
      if (!prev) return prev;
      const existing = prev.likedMusics || [];
      const nextLikes = liked
        ? Array.from(new Set([...existing, musicId]))
        : existing.filter((id) => id !== musicId);
      return { ...prev, likedMusics: nextLikes };
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        updateUserLikes,
        toast,
        showToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
