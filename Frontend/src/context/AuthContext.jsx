import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('cinegraph_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('cinegraph_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('cinegraph_user');
    }
  }, [user]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await authAPI.login({ email, password });
      if (data?.user) {
        // Backend returns { message: "...", user: { id, username, email } }
        const loggedUser = {
          userId: data.user.id || data.user.userId,
          name: data.user.username || data.user.name,
          email: data.user.email,
        };
        setUser(loggedUser);
        return { success: true, user: loggedUser, message: data.message };
      }
      return { success: false, message: data.message || 'Login failed' };
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Login failed';
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const data = await authAPI.register({ name, email, password });
      if (data?.user) {
        const newUser = {
          userId: data.user.id || data.user.userId,
          name: data.user.username || data.user.name,
          email: data.user.email,
        };
        setUser(newUser);
        return { success: true, user: newUser, message: data.message };
      }
      return { success: false, message: data.message || 'Registration failed' };
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Registration failed';
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('cinegraph_user');
    // Clear cookies client-side if possible
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
