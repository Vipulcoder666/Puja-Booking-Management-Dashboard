'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getAuthToken } from '@/lib/api';
import { fetchAdminProfile, loginAdmin, logoutAdmin } from '@/services/authService';
import { AdminUser } from '@/types/booking';

interface AuthContextValue {
  admin: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let active = true;

    async function verifySession() {
      const token = getAuthToken();
      if (!token) {
        if (active) {
          setAdmin(null);
          setLoading(false);
          if (pathname !== '/login') {
            router.replace('/login');
          }
        }
        return;
      }

      try {
        const profile = await fetchAdminProfile();
        if (active) {
          setAdmin(profile);
          if (pathname === '/login') {
            router.replace('/');
          }
        }
      } catch {
        if (active) {
          logoutAdmin();
          setAdmin(null);
          if (pathname !== '/login') {
            router.replace('/login');
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [pathname, router]);

  const login = useCallback(
    async (email: string, password: string) => {
      const user = await loginAdmin(email, password);
      setAdmin(user);
      router.replace('/');
    },
    [router]
  );

  const logout = useCallback(() => {
    logoutAdmin();
    setAdmin(null);
    router.replace('/login');
  }, [router]);

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
