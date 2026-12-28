import type { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowLeft, BarChart3, Dumbbell, Home, LogOut, User as UserIcon } from 'lucide-react';
import { Logo } from './Logo';
import { ButtonLink } from './Button';
import { cn } from '../utils/format';
import { homeFor, useAuth } from '../contexts/AuthContext';

/** Cabeçalho minimalista das páginas públicas. */
export function PublicHeader() {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/5 bg-ink/85 px-5 py-3 backdrop-blur-md">
      <Link to="/" aria-label="TEAM FOGAÇA / FITNESS — página inicial" className="rounded-xl">
        <Logo size={38} withText />
      </Link>
      {user ? (
        <ButtonLink to={homeFor(user)} variant="secondary" size="sm">
          Minha área
        </ButtonLink>
      ) : (
        <ButtonLink to="/login" variant="secondary" size="sm">
          Entrar
        </ButtonLink>
      )}
    </header>
  );
}

/** Barra superior de fluxo com botão Voltar. */
export function TopBar({ title, onBack, backTo, right }: { title?: string; onBack?: () => void; backTo?: string; right?: ReactNode }) {
  const navigate = useNavigate();
  const handleBack = onBack ?? (() => (backTo ? navigate(backTo) : navigate(-1)));
  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-white/5 bg-ink/90 px-3 backdrop-blur-md">
      <button
        type="button"
        onClick={handleBack}
        className="grid size-12 place-items-center rounded-full text-ivory transition hover:bg-white/5"
        aria-label="Voltar"
      >
        <ArrowLeft className="size-5" aria-hidden />
      </button>
      {title && <h1 className="min-w-0 flex-1 truncate text-base font-semibold text-ivory">{title}</h1>}
      {!title && <div className="flex-1" />}
      {right}
    </header>
  );
}

const NAV = [
  { to: '/app', label: 'Início', icon: Home, end: true },
  { to: '/app/programas', label: 'Programas', icon: Dumbbell, end: false },
  { to: '/app/evolucao', label: 'Evolução', icon: BarChart3, end: false },
  { to: '/app/perfil', label: 'Perfil', icon: UserIcon, end: false },
];

/** Barra de navegação inferior fixa da área da assinante. */
export function BottomNav() {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-line bg-ink/95 px-2 pb-safe pt-2 backdrop-blur-lg"
    >
      <ul className="grid grid-cols-4">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'group flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold transition-colors',
                  isActive ? 'text-gold' : 'text-muted hover:text-ivory',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className={cn('grid h-8 w-14 place-items-center rounded-full transition-all duration-300', isActive && 'bg-gold/15')}>
                    <Icon className="size-5" aria-hidden strokeWidth={isActive ? 2.4 : 2} />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Cabeçalho dos painéis internos (largura padrão de desktop). */
export function InternalHeader({ title }: { title: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'admin'
    ? [{ to: '/admin', label: 'Admin' }, { to: '/profissional', label: 'Profissional' }]
    : [{ to: '/profissional', label: 'Fila de anamneses' }];
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-3">
        <Link to="/" className="rounded-xl" aria-label="Página inicial">
          <Logo size={36} withText />
        </Link>
        <span className="hidden h-6 w-px bg-line sm:block" aria-hidden />
        <p className="text-sm font-semibold text-muted">{title}</p>
        <nav aria-label="Painéis" className="ml-auto flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => cn('rounded-xl px-3 py-2 text-sm font-semibold transition', isActive ? 'bg-gold/15 text-gold' : 'text-muted hover:text-ivory')}
            >
              {l.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            className="ml-2 inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ivory"
          >
            <LogOut className="size-4" aria-hidden /> Sair
          </button>
        </nav>
      </div>
    </header>
  );
}
