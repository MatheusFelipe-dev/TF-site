import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Clock,
  Pause,
  PhoneCall,
  Play,
  ShieldAlert,
  Video,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { programService } from '../../services/programService';
import { exerciseService } from '../../services/exerciseService';
import { progressService } from '../../services/progressService';
import type { Effort, Exercise } from '../../types';
import { TopBar } from '../../components/Navigation';
import { Button, ButtonLink } from '../../components/Button';
import { Badge, Card, PageLoader } from '../../components/ui';
import { Modal } from '../../components/Modal';
import { track } from '../../utils/analytics';
import { cn } from '../../utils/format';

const EFFORTS: Array<{ id: Effort; label: string; desc: string }> = [
  { id: 'leve', label: 'Leve', desc: 'Terminei com fôlego tranquilo' },
  { id: 'moderado', label: 'Moderado', desc: 'Desafiador na medida certa' },
  { id: 'intenso', label: 'Intenso', desc: 'Exigiu bastante esforço' },
];

export default function WorkoutSessionPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data, loading, error } = useAsync(async () => {
    const [session, allExercises] = await Promise.all([programService.getSession(id), exerciseService.list()]);
    const byId: Record<string, Exercise> = {};
    allExercises.forEach((e) => {
      byId[e.id] = e;
    });
    return { session, byId };
  }, [id]);

  // Trocas de exercício por alternativa (índice -> exerciseId substituto)
  const [swaps, setSwaps] = useState<Record<number, string>>({});
  const [doneMap, setDoneMap] = useState<Record<number, boolean>>({});
  const [activeIdx, setActiveIdx] = useState(0);
  const [tab, setTab] = useState<'text' | 'alt'>('text');
  const [playing, setPlaying] = useState(false);
  const [effort, setEffort] = useState<Effort | undefined>('moderado');
  const [finishing, setFinishing] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [painModal, setPainModal] = useState(false);
  const [interrupting, setInterrupting] = useState(false);

  const items = useMemo(() => {
    if (!data) return [];
    return data.session.exercises.map((se, index) => {
      const currentId = swaps[index] ?? se.exerciseId;
      const exercise = data.byId[currentId] ?? data.byId[se.exerciseId];
      const alt = exercise?.alternativeId ? data.byId[exercise.alternativeId] : undefined;
      const isSwapped = Boolean(swaps[index] && swaps[index] !== se.exerciseId);
      return { ...se, index, exercise, alt, isSwapped };
    });
  }, [data, swaps]);

  if (loading) return <PageLoader label="Preparando sua sessão…" />;
  if (error || !data) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-lg font-bold text-ivory">{error ?? 'Sessão não encontrada'}</p>
        <ButtonLink to="/app" variant="secondary">
          Voltar ao início
        </ButtonLink>
      </main>
    );
  }

  const active = items[activeIdx] ?? items[0];
  const doneCount = Object.values(doneMap).filter(Boolean).length;

  function swapExercise(index: number, targetId: string) {
    setSwaps((s) => ({ ...s, [index]: targetId }));
    setPlaying(false);
  }

  async function handleFinish() {
    if (!user || !data) return;
    setFinishing(true);
    try {
      const { isFirst } = await progressService.completeSession(user.id, data.session, effort);
      if (isFirst) {
        track('first_session', { session_id: data.session.id, program_id: data.session.programId });
      }
      setCompleted(true);
    } finally {
      setFinishing(false);
    }
  }

  async function handleConfirmInterrupt() {
    if (!user || !data) return;
    setInterrupting(true);
    try {
      await progressService.interruptSession(user.id, data.session);
      setPainModal(false);
      navigate('/app', { replace: true });
    } finally {
      setInterrupting(false);
    }
  }

  if (completed) {
    return (
      <main id="conteudo" className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-12 text-center">
        <span className="grid size-20 animate-pop place-items-center rounded-full border border-success/40 bg-success/15 text-success">
          <CheckCircle2 className="size-10" aria-hidden />
        </span>
        <div>
          <Badge tone="gold">Sessão registrada</Badge>
          <h1 className="mt-3 text-2xl font-bold text-ivory">Parabéns pela constância!</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Você concluiu <strong className="text-ivory">{data.session.title}</strong> ({data.session.durationMin} min). Hidrate-se e
            respeite seu descanso.
          </p>
        </div>
        <div className="mt-4 flex w-full flex-col gap-3">
          <ButtonLink to="/app/evolucao" full>
            Ver minha evolução
          </ButtonLink>
          <ButtonLink to="/app" variant="secondary" full>
            Voltar ao início
          </ButtonLink>
        </div>
      </main>
    );
  }

  return (
    <>
      <TopBar
        title={data.session.title}
        backTo="/app"
        right={
          <Badge tone="gold" className="mr-2">
            {doneCount}/{items.length}
          </Badge>
        }
      />

      <div className="flex flex-1 flex-col gap-5 px-5 pb-10 pt-4">
        {/* Player de vídeo estilizado (placeholder pronto para URLs assinadas futuras) */}
        {active?.exercise && (
          <section aria-label="Demonstração do exercício" className="animate-fade-up">
            <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-[#231e16] via-[#171717] to-[#0f0f0f]">
              <div
                className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-gold/15 blur-2xl"
                aria-hidden
              />
              <div className="flex h-full flex-col justify-between p-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="gold">
                    <Video className="size-3" aria-hidden /> Exercício {activeIdx + 1} de {items.length}
                  </Badge>
                  <span className="rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-muted">
                    {active.exercise.equipment} · {active.exercise.level}
                  </span>
                </div>

                <div className="my-auto flex flex-col items-center text-center">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? 'Pausar demonstração' : 'Reproduzir demonstração'}
                    className="grid size-16 place-items-center rounded-full border border-gold/60 bg-gold/20 text-gold backdrop-blur-sm transition hover:scale-105 hover:bg-gold hover:text-ink"
                  >
                    {playing ? <Pause className="size-7" aria-hidden /> : <Play className="ml-0.5 size-7 fill-current" aria-hidden />}
                  </button>
                  <p className="mt-3 text-base font-bold text-ivory">{active.exercise.name}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {playing ? 'Reproduzindo prévia guiada (stream assinado em breve)' : 'Toque para visualizar a execução guiada'}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-ivory/90">
                  <span>
                    {active.sets} séries × {active.reps}
                  </span>
                  <span className="inline-flex items-center gap-1 text-gold">
                    <Clock className="size-3.5" aria-hidden /> Descanso {active.restSeconds}s
                  </span>
                </div>
              </div>
            </div>

            {/* Abas: Instruções em texto | Ver alternativa */}
            <div className="mt-3 rounded-3xl border border-line bg-surface p-4">
              <div role="tablist" aria-label="Detalhes do exercício" className="grid grid-cols-2 gap-1.5 rounded-2xl bg-ink p-1">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'text'}
                  onClick={() => setTab('text')}
                  className={cn(
                    'min-h-10 rounded-xl px-3 text-xs font-semibold transition',
                    tab === 'text' ? 'bg-gold text-ink' : 'text-muted hover:text-ivory',
                  )}
                >
                  Instruções em texto
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'alt'}
                  onClick={() => setTab('alt')}
                  className={cn(
                    'min-h-10 rounded-xl px-3 text-xs font-semibold transition',
                    tab === 'alt' ? 'bg-gold text-ink' : 'text-muted hover:text-ivory',
                  )}
                >
                  Ver alternativa
                </button>
              </div>

              {tab === 'text' ? (
                <ol className="mt-4 flex flex-col gap-2.5 text-sm leading-relaxed text-muted">
                  {active.exercise.instructions.map((step, i) => (
                    <li key={step} className="flex gap-2.5">
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-gold/15 text-xs font-bold text-gold">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="mt-4">
                  {active.alt ? (
                    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-2 p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-gold">Alternativa equivalente</p>
                          <p className="mt-0.5 text-sm font-bold text-ivory">{active.alt.name}</p>
                          <p className="mt-0.5 text-xs text-muted">
                            Equipamento: {active.alt.equipment} · Nível: {active.alt.level}
                          </p>
                        </div>
                        {active.isSwapped && <Badge tone="gold">Substituído</Badge>}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<ArrowLeftRight className="size-4" aria-hidden />}
                        onClick={() => swapExercise(active.index, active.alt!.id)}
                      >
                        Trocar por {active.alt.name}
                      </Button>
                    </div>
                  ) : (
                    <p className="text-sm text-muted">Este exercício não possui alternativa cadastrada no momento.</p>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Lista de exercícios da sessão */}
        <section aria-labelledby="lista-exercicios">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 id="lista-exercicios" className="text-base font-bold text-ivory">
              Roteiro da sessão
            </h2>
            <span className="text-xs text-muted">Toque no exercício para abrir no player</span>
          </div>

          <ul className="flex flex-col gap-2.5">
            {items.map((item) => {
              const isSelected = item.index === activeIdx;
              const isDone = Boolean(doneMap[item.index]);
              return (
                <li
                  key={`${item.index}-${item.exercise?.id}`}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl border p-3.5 transition',
                    isSelected ? 'border-gold bg-gold/10' : 'border-line bg-surface',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setDoneMap((m) => ({ ...m, [item.index]: !isDone }))}
                    aria-label={isDone ? `Desmarcar ${item.exercise?.name}` : `Marcar ${item.exercise?.name} como feito`}
                    aria-pressed={isDone}
                    className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-xl border transition',
                      isDone ? 'border-gold bg-gold text-ink' : 'border-line bg-surface-2 text-muted hover:border-gold/50',
                    )}
                  >
                    <Check className="size-4" strokeWidth={3} aria-hidden />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveIdx(item.index);
                      setPlaying(false);
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className={cn('truncate text-sm font-bold', isDone ? 'text-muted line-through' : 'text-ivory')}>
                        {item.exercise?.name ?? item.exerciseId}
                      </p>
                      {item.isSwapped && <Badge tone="gold">Alternativa</Badge>}
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.sets} séries · {item.reps} · descanso {item.restSeconds}s
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Registro opcional de esforço percebido */}
        <Card>
          <fieldset>
            <legend className="text-sm font-bold text-ivory">Como sentiu o esforço hoje? (opcional)</legend>
            <p className="mt-0.5 text-xs text-muted">Ajuda a acompanhar sua percepção ao longo das semanas.</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {EFFORTS.map((item) => {
                const selected = effort === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setEffort(selected ? undefined : item.id)}
                    className={cn(
                      'flex min-h-14 flex-col items-center justify-center rounded-2xl border px-2 py-2 text-center transition',
                      selected ? 'border-gold bg-gold/15 text-ivory' : 'border-line bg-surface-2 text-muted hover:text-ivory',
                    )}
                  >
                    <span className="text-sm font-bold">{item.label}</span>
                    <span className="mt-0.5 text-[10px] leading-tight opacity-80">{item.desc}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </Card>

        {/* Ações finais */}
        <div className="flex flex-col gap-3 pt-1">
          <Button full loading={finishing} onClick={handleFinish} icon={<CheckCircle2 className="size-5" aria-hidden />}>
            Concluir sessão
          </Button>
          <Button
            variant="danger"
            size="md"
            full
            icon={<AlertOctagon className="size-4" aria-hidden />}
            onClick={() => setPainModal(true)}
          >
            Interromper por dor ou sintoma
          </Button>
        </div>
      </div>

      {/* Modal de orientação segura */}
      <Modal
        open={painModal}
        onClose={() => setPainModal(false)}
        tone="danger"
        title="Pare imediatamente e cuide de você"
        description="Sua segurança vem sempre antes de qualquer treino."
        footer={
          <div className="flex flex-col gap-2.5">
            <Button variant="danger" full loading={interrupting} onClick={handleConfirmInterrupt}>
              Registrar interrupção e encerrar treino
            </Button>
            <Button variant="ghost" size="md" full onClick={() => setPainModal(false)}>
              Voltar para a sessão
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-3 text-sm leading-relaxed text-muted">
          <div className="rounded-2xl border border-danger/50 bg-danger/10 p-3.5 text-ivory">
            <p className="flex items-center gap-2 font-bold text-danger">
              <PhoneCall className="size-4" aria-hidden /> Sinais de urgência médica
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              Se você sentir <strong>dor ou pressão no peito, falta de ar intensa, tontura forte ou sensação de desmaio</strong>, sente-se
              em local seguro, peça ajuda e acione atendimento de urgência (<strong>SAMU 192</strong>).
            </p>
          </div>
          <div className="flex gap-2.5 rounded-2xl border border-line bg-surface-2 p-3.5 text-xs">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
            <p>
              Para dor articular ou muscular localizada: interrompa o movimento, não tente “compensar” com carga e só retome após avaliação
              de um profissional de saúde ou ajuste pelo suporte.
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
}
