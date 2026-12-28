import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, HeartPulse, LogOut, PhoneCall, ShieldCheck, UserCheck } from 'lucide-react';
import { hasActiveAccess, useAuth } from '../../contexts/AuthContext';
import { TRIAGE_QUESTIONS } from '../../mocks/triage';
import { RESPONSIBLE_PROFESSIONAL } from '../../mocks/users';
import { triageService } from '../../services/triageService';
import type { TriageAnswer, TriageAnswerValue, TriageSubmission } from '../../types';
import { Button, ButtonLink } from '../../components/Button';
import { Alert, Badge, Card, Checkbox, ProgressBar, Textarea } from '../../components/ui';
import { Logo } from '../../components/Logo';
import { cn, formatDate } from '../../utils/format';
import { useAsync } from '../../hooks/useAsync';

const OPTIONS: Array<{ value: TriageAnswerValue; label: string }> = [
  { value: 'sim', label: 'Sim' },
  { value: 'nao', label: 'Não' },
  { value: 'nao_sei', label: 'Não sei' },
];

export default function TriagePage() {
  const { user, refresh, logout } = useAuth();
  const navigate = useNavigate();
  const { data: existing, loading: loadingExisting, reload } = useAsync(
    () => (user ? triageService.getByUser(user.id) : Promise.resolve(null)),
    [user?.id],
  );
  const [answers, setAnswers] = useState<Record<string, TriageAnswer>>({});
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'member') return <Navigate to="/" replace />;
  if (!user.subscription || !hasActiveAccess(user)) return <Navigate to="/oferta" replace />;
  if (user.triageStatus === 'approved' && !editing) return <Navigate to="/app" replace />;

  if (!loadingExisting && existing && (user.triageStatus === 'review' || user.triageStatus === 'urgent') && !editing) {
    return (
      <BlockedTriageScreen
        submission={existing}
        onEdit={() => {
          setAnswers(existing.answers);
          setEditing(true);
        }}
        onLogout={async () => {
          await logout();
          navigate('/login');
        }}
      />
    );
  }

  const answeredCount = TRIAGE_QUESTIONS.filter((q) => Boolean(answers[q.id]?.value)).length;
  const allAnswered = answeredCount === TRIAGE_QUESTIONS.length;

  function setValue(id: string, value: TriageAnswerValue) {
    setAnswers((prev) => ({ ...prev, [id]: { ...prev[id], value } }));
  }

  function setDetails(id: string, details: string) {
    setAnswers((prev) => ({ ...prev, [id]: { value: prev[id]?.value ?? 'sim', details } }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (!allAnswered || !consent || !user) return;
    setSubmitting(true);
    try {
      const result = await triageService.submit(user, answers);
      refresh();
      setEditing(false);
      if (result.status === 'approved') {
        navigate('/app', { replace: true });
      } else {
        reload();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main id="conteudo" className="flex flex-1 flex-col px-5 pb-12 pt-6">
      <header className="flex items-center justify-between">
        <Logo size={38} withText />
        <button
          type="button"
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-muted hover:bg-white/5 hover:text-ivory"
        >
          <LogOut className="size-4" aria-hidden /> Sair
        </button>
      </header>

      <div className="mt-6 animate-fade-up">
        <Badge tone="gold">Etapa obrigatória de segurança</Badge>
        <h1 className="mt-3 text-2xl font-bold leading-snug text-ivory">Anamnese protegida</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Antes de liberar seus treinos, responda com sinceridade sobre sua saúde atual. Se algum item pedir atenção, nossa equipe
          profissional (CREF) revisa seu plano com cuidado.
        </p>
      </div>

      <div className="sticky top-0 z-20 -mx-5 mt-5 border-b border-line bg-ink/95 px-5 py-3 backdrop-blur-md">
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
          <span className="text-muted">Progresso da anamnese</span>
          <span className="text-ivory">
            {answeredCount} de {TRIAGE_QUESTIONS.length}
          </span>
        </div>
        <ProgressBar value={answeredCount} max={TRIAGE_QUESTIONS.length} label="Progresso da anamnese" />
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-4">
        {TRIAGE_QUESTIONS.map((q, index) => {
          const current = answers[q.id];
          const missing = submitted && !current?.value;
          const isUrgent = q.risk === 'urgent';
          return (
            <Card
              key={q.id}
              className={cn(
                'transition-colors',
                isUrgent && 'border-danger/35 bg-gradient-to-br from-danger/5 via-surface to-surface',
                missing && 'border-danger',
              )}
            >
              <fieldset>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-gold">
                    {index + 1}. {q.category}
                  </span>
                  {isUrgent && <Badge tone="danger">Sintoma de alerta</Badge>}
                </div>
                <legend className="mt-2 text-base font-semibold leading-snug text-ivory">{q.label}</legend>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  {OPTIONS.map((opt) => {
                    const active = current?.value === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setValue(q.id, opt.value)}
                        className={cn(
                          'min-h-12 rounded-2xl border px-3 text-sm font-semibold transition-all active:scale-[0.98]',
                          active
                            ? isUrgent && opt.value === 'sim'
                              ? 'border-danger bg-danger/20 text-ivory'
                              : 'border-gold bg-gold text-ink'
                            : 'border-line bg-surface-2 text-ivory/90 hover:border-gold/50',
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {missing && (
                  <p className="mt-2 text-xs font-semibold text-danger" role="alert">
                    Selecione uma opção para esta pergunta.
                  </p>
                )}

                {current?.value && (
                  <div className="mt-3">
                    <Textarea
                      label="Detalhes (opcional)"
                      placeholder="Ex.: há quanto tempo, diagnóstico, orientação recebida…"
                      value={current.details ?? ''}
                      onChange={(e) => setDetails(q.id, e.target.value)}
                      className="[&_textarea]:min-h-20 [&_textarea]:text-sm"
                    />
                  </div>
                )}
              </fieldset>
            </Card>
          );
        })}

        <Card tone="raised" className="mt-2">
          <div className="flex items-start gap-3 text-xs leading-relaxed text-muted">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
            <p>
              <strong className="text-ivory">Proteção LGPD (dados sensíveis de saúde):</strong> suas respostas são acessadas exclusivamente
              pelo Profissional de Educação Física responsável pela validação da sua segurança para treinar e nunca são compartilhadas com
              ferramentas de publicidade ou analytics.
            </p>
          </div>
          <Checkbox
            className="mt-4"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            error={submitted && !consent ? 'Autorize o uso dos dados da anamnese para análise de segurança.' : undefined}
            label="Declaro que as informações acima são verdadeiras e autorizo seu uso exclusivo para avaliação de segurança e liberação do meu programa de treinos."
          />
        </Card>

        {submitted && !allAnswered && (
          <Alert tone="danger" live>
            Responda todas as {TRIAGE_QUESTIONS.length} perguntas antes de enviar sua anamnese.
          </Alert>
        )}

        <Button type="submit" full loading={submitting} icon={<CheckCircle2 className="size-5" aria-hidden />} className="mt-2">
          {submitting ? 'Analisando respostas…' : 'Concluir anamnese'}
        </Button>
      </form>
    </main>
  );
}

function BlockedTriageScreen({
  submission,
  onEdit,
  onLogout,
}: {
  submission: TriageSubmission;
  onEdit: () => void;
  onLogout: () => void;
}) {
  const isUrgent = submission.status === 'urgent';

  return (
    <main id="conteudo" className="flex flex-1 flex-col gap-5 px-5 pb-10 pt-8">
      <div className="flex items-center justify-between">
        <Logo size={38} withText />
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-muted hover:bg-white/5 hover:text-ivory"
        >
          <LogOut className="size-4" aria-hidden /> Sair
        </button>
      </div>

      {isUrgent ? (
        <Card className="animate-fade-up border-danger/60 bg-gradient-to-br from-danger/20 via-surface to-surface">
          <div className="flex items-start gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-danger/20 text-danger">
              <HeartPulse className="size-6" aria-hidden />
            </span>
            <div>
              <Badge tone="danger">Atenção imediata</Badge>
              <h1 className="mt-2 text-xl font-bold text-ivory">Identificamos sintomas de alerta</h1>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ivory/90">
            Você relatou <strong>dor no peito, tontura/desmaio ou falta de ar incomum</strong>. Por segurança, seus treinos{' '}
            <strong>não foram liberados automaticamente</strong>.
          </p>
          <div className="mt-4 rounded-2xl border border-danger/50 bg-black/40 p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-danger">
              <PhoneCall className="size-4" aria-hidden /> Se os sintomas forem atuais ou intensos:
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ivory">
              Não inicie exercícios físicos e procure atendimento médico de urgência ou ligue para o{' '}
              <strong className="underline">SAMU — 192</strong>.
            </p>
            <a
              href="tel:192"
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-danger px-4 text-sm font-bold text-ink transition hover:opacity-90"
            >
              <PhoneCall className="size-4" aria-hidden /> Ligar para SAMU 192
            </a>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            Sua ficha também foi encaminhada ao Profissional de Educação Física ({RESPONSIBLE_PROFESSIONAL.cref}), que poderá solicitar
            liberação médica antes de ativar os treinos.
          </p>
        </Card>
      ) : (
        <Card tone="gold" className="animate-fade-up">
          <div className="flex items-start gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-gold/40 bg-gold/15 text-gold">
              <UserCheck className="size-6" aria-hidden />
            </span>
            <div>
              <Badge tone="warning">Aguardando revisão</Badge>
              <h1 className="mt-2 text-xl font-bold text-ivory">
                Triagem em análise pelo Profissional de Educação Física (CREF)
              </h1>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Para sua segurança, sempre que há relato de condição de saúde, lesão, cirurgia recente, gestação/pós-parto ou restrição, um
            profissional habilitado revisa sua ficha antes de liberar o acesso aos treinos.
          </p>
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between text-xs text-muted">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ivory">
            <Clock className="size-4 text-gold" aria-hidden /> Enviada em {formatDate(submission.submittedAt)}
          </span>
          <span>Prazo médio: até 24h úteis</span>
        </div>
        {submission.alerts.length > 0 && (
          <div className="mt-4 border-t border-line pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Pontos sinalizados para revisão</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {submission.alerts.map((a) => (
                <li key={a}>
                  <Badge tone={isUrgent ? 'danger' : 'warning'}>{a}</Badge>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="mt-4 border-t border-line pt-4 text-xs text-muted">
          Responsável técnica: <strong className="text-ivory">{RESPONSIBLE_PROFESSIONAL.name}</strong> · {RESPONSIBLE_PROFESSIONAL.cref}
        </p>
      </Card>

      <Alert tone="info" icon={<AlertTriangle className="size-5 text-gold" aria-hidden />} title="Dica de teste (Modo Protótipo)">
        Para aprovar esta ficha agora mesmo, acesse <strong className="text-ivory">/login</strong>, entre como{' '}
        <strong className="text-ivory">Profissional (CREF)</strong> e clique em <em>Aprovar e Assinar Plano</em>.
      </Alert>

      <div className="mt-auto flex flex-col gap-3 pt-2">
        <Button variant="secondary" full onClick={onEdit}>
          Revisar ou corrigir minhas respostas
        </Button>
        <ButtonLink to="/login" variant="ghost" size="md" full>
          Trocar perfil de teste
        </ButtonLink>
      </div>
    </main>
  );
}
