import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Play } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { programService } from '../../services/programService';
import { SESSIONS } from '../../mocks/programs';
import type { Environment, Level, ProgramId } from '../../types';
import { Button, ButtonLink } from '../../components/Button';
import { Badge, Card, Skeleton } from '../../components/ui';
import { ProgramSummary } from '../../components/Brand';
import { cn } from '../../utils/format';

const ENVS: Array<'Todos' | Environment> = ['Todos', 'Casa', 'Academia', 'Condomínio'];
const LEVELS: Array<'Todos' | Level> = ['Todos', 'Iniciante', 'Intermediária', 'Avançada'];

export default function ProgramsPage() {
  const { user, updateUser } = useAuth();
  const { data: programs, loading } = useAsync(() => programService.listPrograms());
  const [env, setEnv] = useState<'Todos' | Environment>('Todos');
  const [level, setLevel] = useState<'Todos' | Level>('Todos');
  const [switching, setSwitching] = useState<ProgramId | null>(null);

  const filtered = (programs ?? []).filter(
    (p) => (env === 'Todos' || p.environments.includes(env)) && (level === 'Todos' || p.levels.includes(level)),
  );

  async function selectProgram(id: ProgramId) {
    setSwitching(id);
    try {
      await updateUser({ programId: id });
    } finally {
      setSwitching(null);
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pt-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Catálogo MVP</p>
        <h1 className="mt-1 text-2xl font-bold text-ivory">Programas de treino</h1>
        <p className="mt-1 text-sm text-muted">Filtre por ambiente ou nível e escolha o programa ativo na sua rotina.</p>
      </header>

      {/* Filtros */}
      <div className="flex flex-col gap-3">
        <div>
          <p className="mb-1.5 text-xs font-semibold text-muted">Ambiente</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por ambiente">
            {ENVS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={env === item}
                onClick={() => setEnv(item)}
                className={cn(
                  'min-h-9 rounded-full border px-3.5 text-xs font-semibold transition',
                  env === item ? 'border-gold bg-gold text-ink' : 'border-line bg-surface text-muted hover:text-ivory',
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold text-muted">Nível</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por nível">
            {LEVELS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={level === item}
                onClick={() => setLevel(item)}
                className={cn(
                  'min-h-9 rounded-full border px-3.5 text-xs font-semibold transition',
                  level === item ? 'border-gold bg-gold text-ink' : 'border-line bg-surface text-muted hover:text-ivory',
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid mobile-first */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-56" />)
        ) : filtered.length === 0 ? (
          <Card className="text-center">
            <p className="text-sm font-semibold text-ivory">Nenhum programa combina com esses filtros.</p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3"
              onClick={() => {
                setEnv('Todos');
                setLevel('Todos');
              }}
            >
              Limpar filtros
            </Button>
          </Card>
        ) : (
          filtered.map((program) => {
            const isCurrent = user?.programId === program.id;
            const programSessions = SESSIONS.filter((s) => s.programId === program.id);
            const firstSession = programSessions[0];
            return (
              <Card key={program.id} tone={isCurrent ? 'gold' : 'default'} className="animate-fade-up">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    {program.levels.map((l) => (
                      <Badge key={l}>{l}</Badge>
                    ))}
                  </div>
                  {isCurrent && (
                    <Badge tone="gold">
                      <Check className="size-3" aria-hidden /> Programa atual
                    </Badge>
                  )}
                </div>

                <ProgramSummary program={program} />

                <div className="mt-4 border-t border-line pt-3">
                  <p className="mb-2 text-xs font-semibold text-muted">Sessões incluídas ({programSessions.length})</p>
                  <ul className="flex flex-col gap-1.5">
                    {programSessions.map((s) => (
                      <li key={s.id}>
                        <Link
                          to={`/app/treino/${s.id}`}
                          className="flex items-center justify-between rounded-xl bg-black/25 px-3 py-2 text-xs transition hover:bg-black/45"
                        >
                          <span className="font-semibold text-ivory">{s.title}</span>
                          <span className="inline-flex items-center gap-1 text-muted">
                            <Clock className="size-3 text-gold" aria-hidden /> {s.durationMin} min
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex gap-2">
                  {isCurrent ? (
                    firstSession && (
                      <ButtonLink
                        to={`/app/treino/${firstSession.id}`}
                        size="md"
                        full
                        icon={<Play className="size-4 fill-current" aria-hidden />}
                      >
                        Treinar agora
                      </ButtonLink>
                    )
                  ) : (
                    <Button
                      variant="outline"
                      size="md"
                      full
                      loading={switching === program.id}
                      onClick={() => selectProgram(program.id)}
                    >
                      Ativar este programa
                    </Button>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
