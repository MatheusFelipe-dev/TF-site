import { Link } from 'react-router-dom';
import { Dumbbell, Flame, Home, Sparkles, type LucideIcon } from 'lucide-react';
import type { Program, ProgramId } from '../types';
import { Logo } from './Logo';
import { Badge } from './ui';
import { cn } from '../utils/format';

export const PROGRAM_ICONS: Record<ProgramId, LucideIcon> = {
  'tf-start': Sparkles,
  'tf-home': Home,
  'tf-shape': Flame,
  'tf-strong': Dumbbell,
};

export function ProgramIcon({ id, className }: { id: ProgramId; className?: string }) {
  const Icon = PROGRAM_ICONS[id];
  return (
    <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold', className)}>
      <Icon className="size-6" aria-hidden />
    </span>
  );
}

export function ProgramSummary({ program, compact }: { program: Program; compact?: boolean }) {
  return (
    <div className="flex gap-4">
      <ProgramIcon id={program.id} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-bold text-ivory">{program.name}</h3>
          <Badge tone="gold">{program.weeks} semanas</Badge>
        </div>
        <p className="mt-1 text-sm font-medium text-ivory/90">{program.tagline}</p>
        {!compact && <p className="mt-2 text-sm leading-relaxed text-muted">{program.description}</p>}
        <p className="mt-2 text-xs text-muted">
          {program.sessionMinutes} · {program.daysPerWeek} · {program.environments.join(', ')}
        </p>
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line px-5 py-10 text-sm text-muted">
      <Logo size={40} withText />
      <p className="mt-4 font-medium text-ivory/90">Sua força. Seu ritmo. Sua transformação.</p>
      <nav aria-label="Links legais" className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
        <Link to="/termos" className="font-semibold text-ivory underline-offset-4 hover:text-gold hover:underline">
          Termos de Uso
        </Link>
        <Link to="/privacidade" className="font-semibold text-ivory underline-offset-4 hover:text-gold hover:underline">
          Política de Privacidade
        </Link>
        <Link to="/login" className="font-semibold text-ivory underline-offset-4 hover:text-gold hover:underline">
          Área da assinante
        </Link>
      </nav>
      <p className="mt-6 rounded-2xl border border-line bg-surface p-4 text-xs leading-relaxed">
        <strong className="text-ivory">Aviso importante:</strong> o conteúdo desta plataforma tem caráter educativo e de orientação de
        treino. Não substitui consulta, diagnóstico ou avaliação médica. Em caso de dúvidas sobre sua saúde, procure um profissional
        habilitado.
      </p>
      <p className="mt-6 text-xs">© {new Date().getFullYear()} TEAM FOGAÇA / FITNESS. Plataforma exclusiva para maiores de 18 anos.</p>
    </footer>
  );
}
