import { useMemo, useState, type FormEvent } from 'react';
import { CreditCard, Dumbbell, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useAsync } from '../../hooks/useAsync';
import { exerciseService } from '../../services/exerciseService';
import { subscriptionService } from '../../services/subscriptionService';
import { EQUIPMENT_OPTIONS } from '../../mocks/exercises';
import { PLANS } from '../../mocks/users';
import type { Exercise, Level } from '../../types';
import { InternalHeader } from '../../components/Navigation';
import { Button } from '../../components/Button';
import { Alert, Badge, Card, Input, Select, Skeleton, Textarea } from '../../components/ui';
import { Modal } from '../../components/Modal';
import { cn, formatBRL, formatDate } from '../../utils/format';

const LEVELS: Level[] = ['Iniciante', 'Intermediária', 'Avançada'];
const STATUSES: Array<Exercise['status']> = ['ativo', 'rascunho', 'inativo'];

interface ExerciseDraft {
  id: string;
  name: string;
  equipment: string;
  level: Level;
  status: Exercise['status'];
  muscleGroup: string;
  alternativeId: string;
  instructionsText: string;
}

export default function AdminDashboard() {
  const [tab, setTab] = useState<'exercises' | 'subscriptions'>('exercises');
  const { data: exercises, loading: loadingEx, reload: reloadEx } = useAsync(() => exerciseService.list());
  const { data: subscriptions, loading: loadingSubs } = useAsync(() => subscriptionService.listAll());

  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ExerciseDraft>({
    id: '',
    name: '',
    equipment: 'Nenhum',
    level: 'Iniciante',
    status: 'ativo',
    muscleGroup: 'Pernas e glúteos',
    alternativeId: '',
    instructionsText: '',
  });
  const [formError, setFormError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const filteredExercises = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (exercises ?? []).filter(
      (e) => !q || e.name.toLowerCase().includes(q) || e.id.toLowerCase().includes(q) || e.equipment.toLowerCase().includes(q),
    );
  }, [exercises, query]);

  const byId = useMemo(() => {
    const map: Record<string, Exercise> = {};
    (exercises ?? []).forEach((e) => {
      map[e.id] = e;
    });
    return map;
  }, [exercises]);

  const activeSubs = (subscriptions ?? []).filter((s) => s.status === 'active');
  const monthlyMrrEstimate = activeSubs.reduce((acc, s) => {
    const p = PLANS.find((x) => x.id === s.planId);
    return acc + (p ? p.price / p.months : 0);
  }, 0);

  function openCreate() {
    setEditingId(null);
    setFormError(undefined);
    setDraft({
      id: exerciseService.nextId(),
      name: '',
      equipment: 'Nenhum',
      level: 'Iniciante',
      status: 'ativo',
      muscleGroup: 'Pernas e glúteos',
      alternativeId: '',
      instructionsText: 'Mantenha a postura alinhada.\nExecute o movimento com controle.',
    });
    setModalOpen(true);
  }

  function openEdit(ex: Exercise) {
    setEditingId(ex.id);
    setFormError(undefined);
    setDraft({
      id: ex.id,
      name: ex.name,
      equipment: ex.equipment,
      level: ex.level,
      status: ex.status,
      muscleGroup: ex.muscleGroup,
      alternativeId: ex.alternativeId ?? '',
      instructionsText: ex.instructions.join('\n'),
    });
    setModalOpen(true);
  }

  async function saveExercise(e: FormEvent) {
    e.preventDefault();
    if (draft.name.trim().length < 3) {
      setFormError('Informe um nome válido para o exercício.');
      return;
    }
    const instructions = draft.instructionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const payload: Exercise = {
      id: draft.id.trim(),
      name: draft.name.trim(),
      equipment: draft.equipment,
      level: draft.level,
      status: draft.status,
      muscleGroup: draft.muscleGroup.trim() || 'Geral',
      alternativeId: draft.alternativeId || undefined,
      instructions: instructions.length ? instructions : ['Execute com controle e atenção à postura.'],
    };
    setSaving(true);
    setFormError(undefined);
    try {
      if (editingId) await exerciseService.update(editingId, payload);
      else await exerciseService.create(payload);
      setModalOpen(false);
      reloadEx();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  }

  async function removeExercise(ex: Exercise) {
    await exerciseService.remove(ex.id);
    reloadEx();
  }

  return (
    <>
      <InternalHeader title="Administração da Plataforma" />
      <main id="conteudo" className="mx-auto max-w-6xl px-5 py-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Backoffice MVP</p>
            <h1 className="mt-1 text-2xl font-bold text-ivory">Gestão de Catálogo e Assinaturas</h1>
          </div>

          <div role="tablist" aria-label="Seções administrativas" className="inline-flex rounded-2xl border border-line bg-surface p-1">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'exercises'}
              onClick={() => setTab('exercises')}
              className={cn(
                'inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition',
                tab === 'exercises' ? 'bg-gold text-ink' : 'text-muted hover:text-ivory',
              )}
            >
              <Dumbbell className="size-4" aria-hidden /> Catálogo de Exercícios
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'subscriptions'}
              onClick={() => setTab('subscriptions')}
              className={cn(
                'inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition',
                tab === 'subscriptions' ? 'bg-gold text-ink' : 'text-muted hover:text-ivory',
              )}
            >
              <CreditCard className="size-4" aria-hidden /> Assinaturas
            </button>
          </div>
        </header>

        {/* KPIs */}
        <section className="mt-6 grid gap-4 sm:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs text-muted">Exercícios no catálogo</p>
            <p className="mt-1 text-2xl font-bold text-ivory">{exercises?.length ?? '—'}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted">Assinaturas ativas</p>
            <p className="mt-1 text-2xl font-bold text-gold">{activeSubs.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted">Canceladas</p>
            <p className="mt-1 text-2xl font-bold text-ivory">
              {(subscriptions ?? []).filter((s) => s.status === 'canceled').length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted">Receita mensal equiv. (mock)</p>
            <p className="mt-1 text-2xl font-bold text-success">{formatBRL(monthlyMrrEstimate)}</p>
          </Card>
        </section>

        {tab === 'exercises' ? (
          <section className="mt-8" aria-label="Tabela do catálogo de exercícios">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por ID, nome ou equipamento…"
                  aria-label="Buscar exercício"
                  className="h-11 w-full rounded-2xl border border-line bg-surface pl-10 pr-4 text-sm text-ivory placeholder:text-muted/60 focus:border-gold focus:outline-none"
                />
              </div>
              <Button size="md" icon={<Plus className="size-4" aria-hidden />} onClick={openCreate}>
                Novo exercício
              </Button>
            </div>

            {loadingEx ? (
              <Skeleton className="h-80" />
            ) : (
              <Card className="overflow-x-auto p-0">
                <table className="w-full min-w-[740px] text-left text-sm">
                  <thead className="border-b border-line bg-surface-2 text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="px-4 py-3.5">ID</th>
                      <th className="px-4 py-3.5">Nome</th>
                      <th className="px-4 py-3.5">Equipamento</th>
                      <th className="px-4 py-3.5">Nível</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Alternativa</th>
                      <th className="px-4 py-3.5 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredExercises.map((ex) => {
                      const alt = ex.alternativeId ? byId[ex.alternativeId] : undefined;
                      return (
                        <tr key={ex.id} className="hover:bg-white/[0.02]">
                          <td className="px-4 py-3 font-mono text-xs text-gold">{ex.id}</td>
                          <td className="px-4 py-3 font-semibold text-ivory">
                            {ex.name}
                            <span className="block text-xs font-normal text-muted">{ex.muscleGroup}</span>
                          </td>
                          <td className="px-4 py-3 text-muted">{ex.equipment}</td>
                          <td className="px-4 py-3">
                            <Badge>{ex.level}</Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              tone={ex.status === 'ativo' ? 'success' : ex.status === 'rascunho' ? 'warning' : 'neutral'}
                              className="capitalize"
                            >
                              {ex.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted">{alt ? `${alt.name} (${alt.id})` : '—'}</td>
                          <td className="px-4 py-3">
                            <div className="flex justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => openEdit(ex)}
                                className="grid size-9 place-items-center rounded-xl text-muted hover:bg-white/5 hover:text-gold"
                                aria-label={`Editar ${ex.name}`}
                              >
                                <Pencil className="size-4" aria-hidden />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeExercise(ex)}
                                className="grid size-9 place-items-center rounded-xl text-muted hover:bg-danger/10 hover:text-danger"
                                aria-label={`Excluir ${ex.name}`}
                              >
                                <Trash2 className="size-4" aria-hidden />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Card>
            )}
          </section>
        ) : (
          <section className="mt-8" aria-label="Visão geral de assinaturas">
            {loadingSubs ? (
              <Skeleton className="h-72" />
            ) : (
              <Card className="overflow-x-auto p-0">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-line bg-surface-2 text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="px-4 py-3.5">ID</th>
                      <th className="px-4 py-3.5">Assinante</th>
                      <th className="px-4 py-3.5">Plano</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5">Triagem</th>
                      <th className="px-4 py-3.5">Início</th>
                      <th className="px-4 py-3.5">Renovação / Fim</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {(subscriptions ?? []).map((sub) => (
                      <tr key={sub.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-3 font-mono text-xs text-muted">{sub.id}</td>
                        <td className="px-4 py-3 font-semibold text-ivory">{sub.customer}</td>
                        <td className="px-4 py-3 capitalize text-muted">{sub.planId}</td>
                        <td className="px-4 py-3">
                          <Badge tone={sub.status === 'active' ? 'success' : 'neutral'}>
                            {sub.status === 'active' ? 'Ativa' : 'Cancelada'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            tone={
                              sub.triageStatus === 'approved'
                                ? 'gold'
                                : sub.triageStatus === 'urgent'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {sub.triageStatus === 'approved'
                              ? 'Liberada'
                              : sub.triageStatus === 'urgent'
                                ? 'Urgente'
                                : sub.triageStatus === 'review'
                                  ? 'Em revisão CREF'
                                  : 'Pendente'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-muted">{formatDate(sub.startedAt)}</td>
                        <td className="px-4 py-3 text-muted">{formatDate(sub.renewsAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}
          </section>
        )}
      </main>

      {/* Modal Criar / Editar Exercício */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="lg"
        title={editingId ? `Editar exercício (${editingId})` : 'Novo exercício no catálogo'}
        description="Campos prontos para futura persistência em PostgreSQL + URLs de vídeo."
      >
        <form onSubmit={saveExercise} noValidate className="flex flex-col gap-4">
          {formError && <Alert tone="danger" live>{formError}</Alert>}
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="ID"
              value={draft.id}
              disabled={Boolean(editingId)}
              onChange={(e) => setDraft((d) => ({ ...d, id: e.target.value }))}
              required
            />
            <div className="sm:col-span-2">
              <Input
                label="Nome do exercício"
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Equipamento"
              value={draft.equipment}
              onChange={(e) => setDraft((d) => ({ ...d, equipment: e.target.value }))}
              options={EQUIPMENT_OPTIONS.map((o) => ({ value: o, label: o }))}
            />
            <Select
              label="Nível"
              value={draft.level}
              onChange={(e) => setDraft((d) => ({ ...d, level: e.target.value as Level }))}
              options={LEVELS.map((l) => ({ value: l, label: l }))}
            />
            <Select
              label="Status"
              value={draft.status}
              onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value as Exercise['status'] }))}
              options={STATUSES.map((s) => ({ value: s, label: s }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Grupo muscular"
              value={draft.muscleGroup}
              onChange={(e) => setDraft((d) => ({ ...d, muscleGroup: e.target.value }))}
            />
            <Select
              label="Exercício alternativo"
              value={draft.alternativeId}
              onChange={(e) => setDraft((d) => ({ ...d, alternativeId: e.target.value }))}
              options={[
                { value: '', label: 'Sem alternativa' },
                ...(exercises ?? [])
                  .filter((x) => x.id !== draft.id)
                  .map((x) => ({ value: x.id, label: `${x.name} (${x.id})` })),
              ]}
            />
          </div>

          <Textarea
            label="Instruções passo a passo (uma por linha)"
            value={draft.instructionsText}
            onChange={(e) => setDraft((d) => ({ ...d, instructionsText: e.target.value }))}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="md" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" size="md" loading={saving}>
              {editingId ? 'Salvar alterações' : 'Adicionar ao catálogo'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
