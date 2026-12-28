import { useState } from 'react';
import { CheckCircle2, ClipboardCheck, FileWarning, HeartPulse, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import { triageService } from '../../services/triageService';
import { TRIAGE_QUESTIONS } from '../../mocks/triage';
import { PROGRAMS } from '../../mocks/programs';
import { RESPONSIBLE_PROFESSIONAL } from '../../mocks/users';
import type { ProgramId, TriageSubmission } from '../../types';
import { InternalHeader } from '../../components/Navigation';
import { Button } from '../../components/Button';
import { Alert, Badge, Card, Select, Skeleton, Textarea } from '../../components/ui';
import { Modal } from '../../components/Modal';
import { formatDate } from '../../utils/format';

const VALUE_LABELS = { sim: 'Sim', nao: 'Não', nao_sei: 'Não sei' } as const;

export default function ProfessionalDashboard() {
  const { user } = useAuth();
  const { data, loading, reload } = useAsync(async () => {
    const [pending, reviewed] = await Promise.all([triageService.listPending(), triageService.listReviewed()]);
    return { pending, reviewed };
  });

  const [selected, setSelected] = useState<TriageSubmission | null>(null);
  const [programId, setProgramId] = useState<ProgramId>('tf-start');
  const [notes, setNotes] = useState('');
  const [approving, setApproving] = useState(false);

  const reviewerSignature = `${user?.name ?? RESPONSIBLE_PROFESSIONAL.name} (${user?.cref ?? RESPONSIBLE_PROFESSIONAL.cref})`;

  function openSubmission(sub: TriageSubmission) {
    setSelected(sub);
    setProgramId(sub.programId ?? 'tf-start');
    setNotes(sub.notes ?? '');
  }

  async function approve() {
    if (!selected) return;
    setApproving(true);
    try {
      await triageService.approve(selected.id, {
        reviewer: reviewerSignature,
        notes: notes.trim(),
        programId,
      });
      setSelected(null);
      reload();
    } finally {
      setApproving(false);
    }
  }

  const pending = data?.pending ?? [];
  const reviewed = data?.reviewed ?? [];

  return (
    <>
      <InternalHeader title={`Painel Técnico · ${user?.cref ?? RESPONSIBLE_PROFESSIONAL.cref}`} />
      <main id="conteudo" className="mx-auto max-w-6xl px-5 py-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Revisão clínica e técnica</p>
            <h1 className="mt-1 text-2xl font-bold text-ivory">Fila de Anamneses Bloqueadas</h1>
            <p className="mt-1 text-sm text-muted">
              Assinantes com sintomas de alerta ou condições de saúde aguardando validação profissional antes de liberar o acesso ao treino.
            </p>
          </div>
          <div className="flex gap-3">
            <Card className="px-4 py-3">
              <p className="text-xs text-muted">Pendentes</p>
              <p className="text-2xl font-bold text-gold">{pending.length}</p>
            </Card>
            <Card className="px-4 py-3">
              <p className="text-xs text-muted">Aprovadas por CREF</p>
              <p className="text-2xl font-bold text-success">{reviewed.length}</p>
            </Card>
          </div>
        </header>

        {/* Fila pendente */}
        <section aria-labelledby="fila-pendente" className="mt-8">
          <h2 id="fila-pendente" className="mb-4 text-base font-bold text-ivory">
            Aguardando revisão ({pending.length})
          </h2>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-44" />
              <Skeleton className="h-44" />
            </div>
          ) : pending.length === 0 ? (
            <Card className="flex flex-col items-center gap-2 py-12 text-center">
              <CheckCircle2 className="size-10 text-success" aria-hidden />
              <p className="text-base font-bold text-ivory">Nenhuma anamnese pendente</p>
              <p className="text-sm text-muted">Todas as fichas bloqueadas já foram revisadas e assinadas.</p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {pending.map((item) => {
                const isUrgent = item.status === 'urgent';
                return (
                  <Card
                    key={item.id}
                    className={isUrgent ? 'border-danger/50 bg-gradient-to-br from-danger/10 via-surface to-surface' : undefined}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-ivory">{item.userName}</h3>
                        <p className="text-xs text-muted">
                          {item.userEmail} · Enviada em {formatDate(item.submittedAt)}
                        </p>
                      </div>
                      <Badge tone={isUrgent ? 'danger' : 'warning'}>
                        {isUrgent ? (
                          <>
                            <HeartPulse className="size-3.5" aria-hidden /> Sintoma agudo
                          </>
                        ) : (
                          <>
                            <FileWarning className="size-3.5" aria-hidden /> Revisão CREF
                          </>
                        )}
                      </Badge>
                    </div>

                    <div className="mt-4">
                      <p className="text-xs font-semibold text-muted">Alertas identificados:</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {item.alerts.map((a) => (
                          <Badge key={a} tone={isUrgent ? 'danger' : 'gold'}>
                            {a}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex justify-end border-t border-line pt-4">
                      <Button size="md" onClick={() => openSubmission(item)}>
                        Abrir ficha e revisar
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* Histórico aprovado */}
        {reviewed.length > 0 && (
          <section aria-labelledby="revisadas-titulo" className="mt-10">
            <h2 id="revisadas-titulo" className="mb-3 text-base font-bold text-ivory">
              Recentemente aprovadas e assinadas
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {reviewed.map((item) => (
                <Card key={item.id} tone="raised" className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="text-sm font-bold text-ivory">{item.userName}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      Assinado por {item.reviewedBy} em {formatDate(item.reviewedAt ?? item.submittedAt)}
                    </p>
                  </div>
                  <Badge tone="success">Liberada</Badge>
                </Card>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Modal de revisão da ficha completa */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        size="lg"
        title={selected ? `Anamnese — ${selected.userName}` : 'Anamnese'}
        description={selected ? `${selected.userEmail} · Enviada em ${formatDate(selected.submittedAt)}` : undefined}
        footer={
          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button variant="ghost" size="md" onClick={() => setSelected(null)}>
              Fechar
            </Button>
            <Button
              size="md"
              loading={approving}
              icon={<ClipboardCheck className="size-4" aria-hidden />}
              onClick={approve}
            >
              Aprovar e Assinar Plano (CREF)
            </Button>
          </div>
        }
      >
        {selected && (
          <div className="flex flex-col gap-5">
            {selected.status === 'urgent' && (
              <Alert tone="danger" icon={<HeartPulse className="size-5 text-danger" aria-hidden />} title="Sintoma de alerta relatado">
                Confirme se a assinante já passou por avaliação médica e possui liberação antes de assinar e liberar o programa.
              </Alert>
            )}

            <div className="divide-y divide-line rounded-2xl border border-line bg-surface-2">
              {TRIAGE_QUESTIONS.map((q) => {
                const ans = selected.answers[q.id];
                const flagged = q.risk !== 'info' && (ans?.value === 'sim' || ans?.value === 'nao_sei');
                return (
                  <div key={q.id} className="flex flex-col gap-1.5 p-3.5 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-medium text-ivory">{q.label}</p>
                      <Badge tone={flagged ? (q.risk === 'urgent' ? 'danger' : 'warning') : 'neutral'}>
                        {ans ? VALUE_LABELS[ans.value] : '—'}
                      </Badge>
                    </div>
                    {ans?.details && (
                      <p className="rounded-xl bg-black/30 px-3 py-2 text-xs text-ivory/90">
                        <strong className="text-gold">Relato da aluna:</strong> {ans.details}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Programa liberado para a assinante"
                value={programId}
                onChange={(e) => setProgramId(e.target.value as ProgramId)}
                options={PROGRAMS.map((p) => ({ value: p.id, label: `${p.name} (${p.weeks} semanas)` }))}
              />
              <div className="flex items-end">
                <div className="flex w-full items-center gap-2 rounded-2xl border border-line bg-surface-2 px-4 py-3 text-xs text-muted">
                  <ShieldCheck className="size-4 shrink-0 text-gold" aria-hidden />
                  <span>
                    Assinatura digital: <strong className="text-ivory">{reviewerSignature}</strong>
                  </span>
                </div>
              </div>
            </div>

            <Textarea
              label="Recomendações e adaptações técnicas (opcional)"
              placeholder="Ex.: Evitar impacto nos primeiros 15 dias; priorizar alternativas sem salto…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        )}
      </Modal>
    </>
  );
}
