import { Navigate } from 'react-router-dom';
import { CalendarClock, CheckCircle2, RefreshCcw, ShieldCheck, Undo2 } from 'lucide-react';
import { TopBar } from '../../components/Navigation';
import { ButtonLink } from '../../components/Button';
import { Alert, Card, Skeleton } from '../../components/ui';
import { useAsync, useTrackOnce } from '../../hooks/useAsync';
import { subscriptionService } from '../../services/subscriptionService';
import { useQuiz } from '../../contexts/QuizContext';
import { PROGRAMS } from '../../mocks/programs';
import { formatBRL } from '../../utils/format';

export default function OfferPage() {
  const quiz = useQuiz();
  const { data: plans, loading } = useAsync(() => subscriptionService.listPlans());
  useTrackOnce('offer_view', undefined, !quiz.isUnderage);

  if (quiz.isUnderage) return <Navigate to="/quiz" replace />;
  const program = quiz.recommendation ? PROGRAMS.find((p) => p.id === quiz.recommendation!.programId) : null;

  return (
    <>
      <TopBar title="Planos de assinatura" />
      <main id="conteudo" className="flex flex-1 flex-col gap-5 px-5 pb-10 pt-6">
        <header className="animate-fade-up">
          <h1 className="text-2xl font-bold leading-tight text-ivory">Escolha como quer assinar</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Todos os planos dão acesso aos 4 programas, anamnese com revisão profissional e registro de evolução. A diferença é só a
            periodicidade de cobrança.
          </p>
          {program && (
            <p className="mt-4 rounded-2xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-ivory">
              Seu programa recomendado: <strong className="text-gold">{program.name}</strong>
            </p>
          )}
        </header>

        <div className="flex flex-col gap-4">
          {loading || !plans
            ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-80" />)
            : plans.map((plan, i) => (
                <Card key={plan.id} className="animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
                  <section aria-labelledby={`plan-${plan.id}`}>
                    <h2 id={`plan-${plan.id}`} className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
                      Plano {plan.name}
                    </h2>
                    <p className="mt-3 flex items-baseline gap-2">
                      <span className="text-4xl font-bold tracking-tight text-ivory">{formatBRL(plan.price)}</span>
                      <span className="text-sm font-medium text-muted">{plan.periodLabel}</span>
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      Valor total {plan.billingLabel}
                      {plan.months > 1 && <> · equivale a {formatBRL(plan.price / plan.months)}/mês</>}
                    </p>

                    <ul className="mt-5 flex flex-col gap-3 text-sm">
                      <li className="flex gap-3 text-muted">
                        <RefreshCcw className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                        <span><strong className="text-ivory">Renovação:</strong> {plan.renewalRule}</span>
                      </li>
                      <li className="flex gap-3 text-muted">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                        <span><strong className="text-ivory">Cancelamento simples</strong> na sua conta, sem multa e sem precisar falar com ninguém.</span>
                      </li>
                      <li className="flex gap-3 text-muted">
                        <Undo2 className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                        <span><strong className="text-ivory">Direito de arrependimento:</strong> 7 dias com reembolso integral (art. 49 do CDC).</span>
                      </li>
                    </ul>

                    <ButtonLink to={`/checkout?plano=${plan.id}`} variant="outline" full className="mt-6" aria-label={`Escolher plano ${plan.name} por ${formatBRL(plan.price)} ${plan.periodLabel}`}>
                      Escolher plano {plan.name}
                    </ButtonLink>
                  </section>
                </Card>
              ))}
        </div>

        <Alert tone="info" icon={<ShieldCheck className="size-5 text-gold" aria-hidden />}>
          Após a assinatura, você preenche uma <strong>anamnese segura</strong>. Se alguma resposta pedir atenção, um profissional CREF revisa
          antes de liberar os treinos.
        </Alert>
        <p className="flex items-center gap-2 text-xs text-muted">
          <CalendarClock className="size-4" aria-hidden /> Preços em reais, com impostos inclusos. Sem taxas adicionais.
        </p>
      </main>
    </>
  );
}
