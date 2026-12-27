"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

export interface ClientUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: "trainee" | "admin";
}

interface AuthContextValue {
  user: ClientUser | null;
  enrollmentsCount: number;
  loading: boolean;
  refreshAuth: () => Promise<void>;
  setUser: (u: ClientUser | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  enrollmentsCount: 0,
  loading: true,
  refreshAuth: async () => {},
  setUser: () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [enrollmentsCount, setEnrollmentsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user || null);
      setEnrollmentsCount(typeof data.enrollmentsCount === "number" ? data.enrollmentsCount : 0);
    } catch {
      setUser(null);
      setEnrollmentsCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setEnrollmentsCount(0);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, enrollmentsCount, loading, refreshAuth, setUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
