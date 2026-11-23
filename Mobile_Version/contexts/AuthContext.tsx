import React, { createContext, useState, useContext, useEffect } from 'react';
import { storage } from '../utils/storage';
import { api } from '../services/api';
import { API_BASE } from '../constants/config';

interface User {
  user_id: number;
  student_faculty_id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  role: string;
  status?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: any) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const stored = await storage.getItem('user');
      if (stored) setUser(JSON.parse(stored));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const result = await api.login(email, password);
      if (result.success && result.data) {
        await storage.setItem('user', JSON.stringify(result.data));
        setUser(result.data);
        return { success: true };
      }
      return { success: false, error: result.message || 'Login failed' };
    } catch (error) {
      if (error instanceof Error && error.message === 'REQUEST_TIMEOUT') {
        return { success: false, error: 'Server connection timed out. Check that your phone and computer use the same Wi-Fi.' };
      }
      if (error instanceof Error && error.message.startsWith('HTTP_')) {
        return { success: false, error: 'The login server returned an error. Check that Apache is running.' };
      }
      return { success: false, error: `Network error. Confirm the phone can reach ${API_BASE}.` };
    }
  };

  const register = async (data: any) => {
    try {
      const result = await api.register(data);
      if (result.success && result.data) {
        await storage.setItem('user', JSON.stringify(result.data));
        setUser(result.data);
        return { success: true };
      }
      return { success: false, error: result.message || 'Registration failed' };
    } catch (error) {
      if (error instanceof Error && error.message === 'REQUEST_TIMEOUT') {
        return { success: false, error: 'Server connection timed out. Check that your phone and computer use the same Wi-Fi.' };
      }
      if (error instanceof Error && error.message.startsWith('HTTP_')) {
        return { success: false, error: 'The registration server returned an error. Check that Apache is running.' };
      }
      return { success: false, error: `Network error. Confirm the phone can reach ${API_BASE}.` };
    }
  };

  const logout = async () => {
    await storage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin: user?.role === 'ADMIN', login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}