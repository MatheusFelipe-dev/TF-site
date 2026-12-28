import { Link } from 'react-router-dom';
import { Award, CalendarCheck2, ChevronRight, Clock, Dumbbell, Flame, Play, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { programService } from '../../services/programService';
import { progressService } from '../../services/progressService';
import { RESPONSIBLE_PROFESSIONAL } from '../../mocks/users';
import { ButtonLink } from '../../components/Button';
import { Badge, Card, ProgressBar, Skeleton } from '../../components/ui';
import { Logo } from '../../components/Logo';
import { ProgramIcon } from '../../components/Brand';
import { firstName, startOfWeek } from '../../utils/format';

export default function MemberHomePage() {
  const { user } = useAuth();
  const programId = user?.programId ?? 'tf-start';
  const weeklyGoal = user?.weeklyGoal ?? 3;

  const { data, loading } = useAsync(async () => {
    const [program, history, sessions] = await Promise.all([
      programService.getProgram(programId),
      progressService.listHistory(user!.id),
      programService.listSessions(programId),
    ]);
    const nextSession = await programService.getNextSession(programId, history);
    return { program, history, sessions, nextSession };
  }, [user?.id, programId]);

  const weekStart = startOfWeek();
  const doneThisWeek = (data?.history ?? []).filter((h) => !h.interrupted && new Date(h.date) >= weekStart).length;
  const totalDone = (data?.history ?? []).filter((h) => !h.interrupted).length;

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pt-6">
      {/* Header com saudação */}
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Sua jornada</p>
          <h1 className="mt-1 text-2xl font-bold text-ivory">Olá, {firstName(user?.name ?? 'Assinante')}</h1>
        </div>
        <Logo size={40} />
      </header>

      {/* Card Meta Semanal */}
      <Card className="animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              <Flame className="size-4 text-gold" aria-hidden /> Meta semanal
            </p>
            <p className="mt-1 text-2xl font-bold text-ivory">
              {doneThisWeek} <span className="text-base font-medium text-muted">de {weeklyGoal} sessões</span>
            </p>
          </div>
          <Badge tone={doneThisWeek >= weeklyGoal ? 'success' : 'gold'}>
            {doneThisWeek >= weeklyGoal ? 'Meta concluída' : `Faltam ${Math.max(0, weeklyGoal - doneThisWeek)}`}
          </Badge>
        </div>
        <ProgressBar
          className="mt-4"
          value={Math.min(doneThisWeek, weeklyGoal)}
          max={weeklyGoal}
          label="Progresso da meta semanal"
        />
        <div className="mt-3 flex items-center justify-between text-xs text-muted">
          <span>Constância acima de intensidade.</span>
          <Link to="/app/evolucao" className="inline-flex items-center gap-1 font-semibold text-gold hover:underline">
            Ver calendário <ChevronRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </Card>

      {/* Card Treino de Hoje */}
      {loading || !data ? (
        <Skeleton className="h-64" />
      ) : (
        <Card tone="gold" className="animate-fade-up [animation-delay:70ms]">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="gold">
              <Sparkles className="size-3.5" aria-hidden /> Treino de Hoje
            </Badge>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
              <Clock className="size-3.5 text-gold" aria-hidden /> {data.nextSession.durationMin} min
            </span>
          </div>

          <div className="mt-4 flex items-start gap-3.5">
            <ProgramIcon id={data.program.id} />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gold">{data.program.name}</p>
              <h2 className="mt-0.5 text-xl font-bold text-ivory">{data.nextSession.title}</h2>
              <p className="mt-1 text-sm text-muted">
                {data.nextSession.focus} · {data.nextSession.exercises.length} exercícios
              </p>
            </div>
          </div>

          <ButtonLink
            to={`/app/treino/${data.nextSession.id}`}
            full
            className="mt-6"
            icon={<Play className="size-5 fill-current" aria-hidden />}
          >
            Iniciar sessão
          </ButtonLink>
        </Card>
      )}

      {/* Outras sessões do programa atual */}
      {data && (
        <section aria-labelledby="sessoes-programa" className="animate-fade-up [animation-delay:120ms]">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="sessoes-programa" className="text-base font-bold text-ivory">
              Sessões do {data.program.name}
            </h2>
            <Link to="/app/programas" className="text-xs font-semibold text-gold hover:underline">
              Trocar programa
            </Link>
          </div>
          <div className="flex flex-col gap-2.5">
            {data.sessions.map((s) => (
              <Link
                key={s.id}
                to={`/app/treino/${s.id}`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5 transition hover:border-gold/50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-gold">
                    <Dumbbell className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ivory">{s.title}</p>
                    <p className="truncate text-xs text-muted">
                      {s.focus} · {s.durationMin} min
                    </p>
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Resumo rápido */}
      <Card tone="raised" className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CalendarCheck2 className="size-5 text-gold" aria-hidden />
          <div>
            <p className="text-sm font-bold text-ivory">{totalDone} sessões concluídas</p>
            <p className="text-xs text-muted">Acompanhe seu histórico completo</p>
          </div>
        </div>
        <ButtonLink to="/app/evolucao" variant="secondary" size="sm">
          Evolução
        </ButtonLink>
      </Card>

      {/* Rodapé técnico com CREF responsável */}
      <footer className="mt-auto rounded-2xl border border-line bg-surface/70 p-4 text-xs leading-relaxed text-muted">
        <div className="flex items-start gap-2.5">
          <Award className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
          <div>
            <p className="font-semibold text-ivory">Responsável técnica pelo plano</p>
            <p className="mt-0.5">
              {RESPONSIBLE_PROFESSIONAL.name} · <strong className="text-gold">{RESPONSIBLE_PROFESSIONAL.cref}</strong>
            </p>
            <p className="mt-1 text-[11px] opacity-80">
              Treine respeitando seus limites. Em caso de dor aguda ou mal-estar, interrompa a sessão imediatamente.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
