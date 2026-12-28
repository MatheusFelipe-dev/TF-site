import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { User } from '../types';
import { authService, type QuickProfile, type RegisterInput } from '../services/authService';
import { clearAll } from '../services/storage';

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  quickLogin: (profile: QuickProfile) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  updateUser: (patch: Partial<User>) => Promise<User>;
  refresh: () => void;
  resetPrototype: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => authService.getCurrentUserSync());

  const login = useCallback(async (email: string, password: string) => {
    const u = await authService.login(email, password);
    setUser(u);
    return u;
  }, []);

  const quickLogin = useCallback(async (profile: QuickProfile) => {
    const u = await authService.quickLogin(profile);
    setUser(u);
    return u;
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const u = await authService.register(input);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const updateUser = useCallback(
    async (patch: Partial<User>) => {
      if (!user) throw new Error('Sem sessão ativa');
      const u = await authService.updateUser(user.id, patch);
      setUser(u);
      return u;
    },
    [user],
  );

  const refresh = useCallback(() => setUser(authService.getCurrentUserSync()), []);

  const resetPrototype = useCallback(() => {
    clearAll();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, login, quickLogin, register, logout, updateUser, refresh, resetPrototype }),
    [user, login, quickLogin, register, logout, updateUser, refresh, resetPrototype],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}

/** Rota inicial de cada perfil. */
// eslint-disable-next-line react-refresh/only-export-components
export function homeFor(user: User | null): string {
  if (!user) return '/';
  if (user.role === 'professional') return '/profissional';
  if (user.role === 'admin') return '/admin';
  if (!user.subscription || !hasActiveAccess(user)) return '/oferta';
  if (user.triageStatus !== 'approved') return '/triagem';
  return '/app';
}

// eslint-disable-next-line react-refresh/only-export-components
export function hasActiveAccess(user: User): boolean {
  const sub = user.subscription;
  if (!sub) return false;
  if (sub.status === 'active') return true;
  return new Date(sub.renewsAt).getTime() > Date.now();
}
