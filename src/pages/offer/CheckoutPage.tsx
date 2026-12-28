import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { FlaskConical, Lock } from 'lucide-react';
import { TopBar } from '../../components/Navigation';
import { Button } from '../../components/Button';
import { Alert, Card, Checkbox } from '../../components/ui';
import { useTrackOnce } from '../../hooks/useAsync';
import { subscriptionService } from '../../services/subscriptionService';
import { useAuth } from '../../contexts/AuthContext';
import { useQuiz } from '../../contexts/QuizContext';
import { track } from '../../utils/analytics';
import { addMonths, formatBRL, formatDate } from '../../utils/format';

export default function CheckoutPage() {
  const [params] = useSearchParams();
  const plan = subscriptionService.getPlanSync(params.get('plano'));
  const { user, refresh } = useAuth();
  const quiz = useQuiz();
  const navigate = useNavigate();
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  useTrackOnce('checkout_start', { plan_id: plan?.id }, Boolean(plan));

  if (quiz.isUnderage) return <Navigate to="/quiz" replace />;
  if (!plan) return <Navigate to="/oferta" replace />;

  const nextCharge = addMonths(new Date(), plan.months).toISOString();

  async function pay() {
    setSubmitted(true);
    if (!terms || !privacy || !plan) return;
    setLoading(true);
    setError(undefined);
    try {
      await subscriptionService.simulatePayment(plan.id);
      track('purchase', { plan_id: plan.id });
      if (user?.role === 'member') {
        await subscriptionService.subscribe(user.id, plan.id);
        refresh();
        navigate('/triagem');
      } else {
        subscriptionService.setPendingPlan(plan.id);
        navigate('/cadastro');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível concluir. Tente novamente.');
      setLoading(false);
    }
  }

  return (
    <>
      <TopBar title="Checkout" backTo="/oferta" />
      <main id="conteudo" className="flex flex-1 flex-col gap-5 px-5 pb-10 pt-6">
        <Alert tone="warning" icon={<FlaskConical className="size-5 text-warning" aria-hidden />} title="Ambiente demonstrativo">
          Nenhum dado de cartão é solicitado e nenhuma cobrança real é feita nesta versão.
        </Alert>

        <Card>
          <h1 className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">Resumo do pedido</h1>
          <dl className="mt-4 divide-y divide-line text-sm">
            {[
              ['Plano', `TEAM FOGAÇA — ${plan.name}`],
              ['Valor total', formatBRL(plan.price)],
              ['Periodicidade', plan.billingLabel],
              ['Primeira cobrança', 'Hoje (simulada)'],
              ['Próxima renovação', formatDate(nextCharge)],
              ['Arrependimento', 'Até 7 dias, reembolso integral'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold text-ivory">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted">{plan.renewalRule} Cancele quando quiser em Perfil › Gerenciar assinatura.</p>
        </Card>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-sm font-semibold text-ivory">Aceites obrigatórios</legend>
          <Checkbox
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            error={submitted && !terms ? 'É necessário aceitar os Termos de Uso para continuar.' : undefined}
            label={<>Li e aceito os <Link to="/termos" target="_blank" className="font-semibold text-gold underline underline-offset-4">Termos de Uso</Link>, incluindo as regras de renovação e cancelamento.</>}
          />
          <Checkbox
            checked={privacy}
            onChange={(e) => setPrivacy(e.target.checked)}
            error={submitted && !privacy ? 'É necessário aceitar a Política de Privacidade para continuar.' : undefined}
            label={<>Li e aceito a <Link to="/privacidade" target="_blank" className="font-semibold text-gold underline underline-offset-4">Política de Privacidade</Link>.</>}
          />
        </fieldset>

        {error && <Alert tone="danger" live>{error}</Alert>}

        <div className="mt-auto flex flex-col gap-3 pt-4">
          <Button full loading={loading} onClick={pay} icon={<Lock className="size-4" aria-hidden />}>
            {loading ? 'Processando…' : 'Simular pagamento aprovado'}
          </Button>
          <p className="text-center text-xs text-muted">
            {user?.role === 'member' ? 'Em seguida você preencherá a anamnese.' : 'Em seguida você cria sua conta e preenche a anamnese.'}
          </p>
        </div>
      </main>
    </>
  );
}
