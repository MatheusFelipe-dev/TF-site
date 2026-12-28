import { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock, PauseCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { progressService } from '../../services/progressService';
import { Badge, Card, Skeleton } from '../../components/ui';
import { cn, formatDate, isSameDay } from '../../utils/format';

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export default function EvolutionPage() {
  const { user } = useAuth();
  const { data: history, loading } = useAsync(() => progressService.listHistory(user!.id), [user?.id]);
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthLabel = cursor.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const calendarCells = useMemo(() => {
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7; // segunda = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ day: number | null; trained: boolean; isToday: boolean }> = [];
    for (let i = 0; i < offset; i++) cells.push({ day: null, trained: false, isToday: false });
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const trained = (history ?? []).some((h) => !h.interrupted && isSameDay(new Date(h.date), date));
      cells.push({ day, trained, isToday: isSameDay(today, date) });
    }
    return cells;
  }, [year, month, history]);

  const completedInMonth = calendarCells.filter((c) => c.trained).length;
  const totalCompleted = (history ?? []).filter((h) => !h.interrupted).length;

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pt-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Constância</p>
        <h1 className="mt-1 text-2xl font-bold text-ivory">Sua evolução</h1>
        <p className="mt-1 text-sm text-muted">Acompanhe os dias treinados e o histórico das suas sessões.</p>
      </header>

      {/* Métricas rápidas */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <p className="text-xs font-medium text-muted">Dias treinados no mês</p>
          <p className="mt-1 text-3xl font-bold text-gold">{completedInMonth}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-muted">Sessões concluídas</p>
          <p className="mt-1 text-3xl font-bold text-ivory">{totalCompleted}</p>
        </Card>
      </div>

      {/* Calendário visual */}
      <Card>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="grid size-10 place-items-center rounded-full text-muted hover:bg-white/5 hover:text-ivory"
            aria-label="Mês anterior"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <h2 className="text-sm font-bold capitalize text-ivory">{monthLabel}</h2>
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="grid size-10 place-items-center rounded-full text-muted hover:bg-white/5 hover:text-ivory"
            aria-label="Próximo mês"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-muted">
          {WEEKDAYS.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) =>
            cell.day === null ? (
              <span key={`empty-${idx}`} className="aspect-square" aria-hidden />
            ) : (
              <div
                key={cell.day}
                aria-label={`Dia ${cell.day}${cell.trained ? ', treino concluído' : ''}`}
                className={cn(
                  'grid aspect-square place-items-center rounded-xl text-xs font-semibold transition',
                  cell.trained
                    ? 'border border-gold bg-gold text-ink shadow-[0_0_16px_-4px_rgba(197,163,106,0.8)]'
                    : cell.isToday
                      ? 'border border-gold/60 bg-surface-2 text-ivory'
                      : 'bg-surface-2/60 text-muted',
                )}
              >
                {cell.day}
              </div>
            ),
          )}
        </div>

        <div className="mt-4 flex items-center gap-4 border-t border-line pt-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded bg-gold" aria-hidden /> Dia treinado
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded border border-gold/60 bg-surface-2" aria-hidden /> Hoje
          </span>
        </div>
      </Card>

      {/* Histórico */}
      <section aria-labelledby="historico-titulo">
        <h2 id="historico-titulo" className="mb-3 flex items-center gap-2 text-base font-bold text-ivory">
          <CalendarDays className="size-4 text-gold" aria-hidden /> Histórico de sessões
        </h2>
        {loading ? (
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        ) : !history || history.length === 0 ? (
          <Card className="text-center">
            <p className="text-sm font-semibold text-ivory">Você ainda não concluiu nenhuma sessão.</p>
            <p className="mt-1 text-xs text-muted">Seu histórico aparecerá aqui assim que finalizar seu primeiro treino.</p>
          </Card>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {history.map((item) => (
              <li key={item.id}>
                <Card className="flex items-center justify-between gap-3 p-4">
                  <div className="flex items-start gap-3 min-w-0">
                    {item.interrupted ? (
                      <PauseCircle className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
                    ) : (
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ivory">{item.title}</p>
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                        <span>{formatDate(item.date)}</span>
                        {!item.interrupted && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3" aria-hidden /> {item.durationMin} min
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  {item.interrupted ? (
                    <Badge tone="warning">Interrompida</Badge>
                  ) : item.effort ? (
                    <Badge tone="gold" className="capitalize">
                      {item.effort}
                    </Badge>
                  ) : (
                    <Badge tone="success">Concluída</Badge>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
