import { useEffect, type ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { hasActiveAccess, homeFor, useAuth } from '../contexts/AuthContext';
import type { Role } from '../types';
import { BottomNav } from './Navigation';

/** Container mobile-only: no desktop é centralizado sobre fundo escuro. */
export function MobileLayout() {
  return (
    <div className="min-h-dvh bg-void">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col bg-ink shadow-[0_0_80px_-20px_rgba(0,0,0,0.9)] sm:border-x sm:border-white/5">
        <Outlet />
      </div>
    </div>
  );
}

/** Layout da área da assinante com Bottom Nav fixa. */
export function MemberLayout() {
  return (
    <>
      <main id="conteudo" className="flex flex-1 flex-col pb-28">
        <Outlet />
      </main>
      <BottomNav />
    </>
  );
}

export function InternalLayout() {
  return (
    <div className="min-h-dvh bg-ink">
      <Outlet />
    </div>
  );
}

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!roles.includes(user.role)) return <Navigate to={homeFor(user)} replace />;
  return <>{children}</>;
}

/** Assinatura ativa + anamnese aprovada são obrigatórias para acessar os treinos. */
export function RequireMemberAccess({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!user.subscription || !hasActiveAccess(user)) return <Navigate to="/oferta" replace />;
  if (user.triageStatus !== 'approved') return <Navigate to="/triagem" replace />;
  return <>{children}</>;
}
