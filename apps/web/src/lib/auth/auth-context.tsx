'use client';

import { createContext, useContext, type ReactNode } from 'react';

type AuthContextValue = {
  isAdmin: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  isAdmin,
  children,
}: AuthContextValue & { children: ReactNode }) {
  return (
    <AuthContext.Provider value={{ isAdmin }}>{children}</AuthContext.Provider>
  );
}

function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return value;
}

export function useIsAdmin(): boolean {
  return useAuth().isAdmin;
}

export function AdminOnly({ children }: { children: ReactNode }) {
  const isAdmin = useIsAdmin();

  if (!isAdmin) return;

  return children;
}
