import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Info, Undo2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { subscriptionService } from '../../services/subscriptionService';
import { TopBar } from '../../components/Navigation';
import { Button, ButtonLink } from '../../components/Button';
import { Alert, Badge, Card, Textarea } from '../../components/ui';
import { track } from '../../utils/analytics';
import { formatBRL, formatDateLong } from '../../utils/format';

export default function CancellationPage() {
  const { user, refresh } = useAuth();
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState<{ protocol: string; endsAt: string; refund: boolean } | null>(null);

  if (!user) return <Navigate to="/login" replace />;
  const sub = user.subscription;
  if (!sub) return <Navigate to="/oferta" replace />;

  const plan = subscriptionService.getPlanSync(sub.planId);
  const within7Days = subscriptionService.isWithinWithdrawalPeriod(sub.startedAt);
  const alreadyCanceled = sub.status === 'canceled' && !confirmation;

  async function confirmCancel() {
    if (!user || !sub) return;
    setLoading(true);
    try {
      const res = await subscriptionService.cancel(user.id);
      track('cancel', { plan_id: sub.planId });
      refresh();
      setConfirmation(res);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <TopBar title="Gerenciar assinatura" backTo="/app/perfil" />
      <main id="conteudo" className="flex flex-1 flex-col gap-5 px-5 pb-10 pt-6">
        {confirmation || alreadyCanceled ? (
          <div className="flex flex-1 animate-fade-up flex-col gap-5" role="status">
            <Card tone="gold">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-7 shrink-0 text-success" aria-hidden />
                <div>
                  <Badge tone="success">Cancelamento confirmado</Badge>
                  <h1 className="mt-2 text-xl font-bold text-ivory">Sua assinatura não será mais renovada</h1>
                </div>
              </div>
              <dl className="mt-5 divide-y divide-line text-sm">
                <div className="flex justify-between py-2.5">
                  <dt className="text-muted">Protocolo</dt>
                  <dd className="font-mono font-semibold text-gold">
                    {confirmation?.protocol ?? sub.cancelProtocol ?? '—'}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-muted">Término do acesso</dt>
                  <dd className="font-semibold text-ivory">{formatDateLong(confirmation?.endsAt ?? sub.renewsAt)}</dd>
                </div>
                {confirmation?.refund && (
                  <div className="flex justify-between py-2.5">
                    <dt className="text-muted">Reembolso (CDC 7 dias)</dt>
                    <dd className="font-semibold text-success">Integral solicitado</dd>
                  </div>
                )}
              </dl>
            </Card>

            <Alert tone="info" icon={<Info className="size-5 text-gold" aria-hidden />}>
              {confirmation?.refund
                ? 'Como o cancelamento ocorreu dentro do prazo legal de 7 dias, o estorno integral é processado automaticamente.'
                : `Você continua com acesso normal aos treinos até ${formatDateLong(confirmation?.endsAt ?? sub.renewsAt)}, sem nenhuma nova cobrança.`}
            </Alert>

            <div className="mt-auto flex flex-col gap-3">
              <ButtonLink to="/app/perfil" full>
                Voltar ao meu perfil
              </ButtonLink>
              <ButtonLink to="/oferta" variant="ghost" size="md" full>
                Ver planos para reativar no futuro
              </ButtonLink>
            </div>
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-2xl font-bold text-ivory">Cancelar assinatura</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Processo direto e sem obstáculos. Veja abaixo exatamente o que acontece ao confirmar.
              </p>
            </div>

            <Card>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold">Resumo atual</p>
              <p className="mt-1 text-lg font-bold text-ivory">
                Plano {plan?.name} · {plan ? formatBRL(plan.price) : ''}
              </p>

              <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 text-sm text-muted">
                <div className="flex gap-3">
                  <CalendarCheck className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
                  <p>
                    {within7Days ? (
                      <>
                        Você está dentro dos <strong className="text-ivory">7 dias de arrependimento (art. 49 do CDC)</strong>: o acesso é
                        encerrado imediatamente com <strong className="text-ivory">reembolso integral</strong>.
                      </>
                    ) : (
                      <>
                        Seu acesso permanece liberado até <strong className="text-ivory">{formatDateLong(sub.renewsAt)}</strong> e nenhuma
                        nova cobrança será realizada após essa data.
                      </>
                    )}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Undo2 className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
                  <p>Seu histórico de evolução permanece salvo caso deseje retornar no futuro.</p>
                </div>
              </div>
            </Card>

            <Textarea
              label="Quer nos contar o motivo? (totalmente opcional)"
              placeholder="Sua resposta não impede nem atrasa o cancelamento."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            <div className="mt-auto flex flex-col gap-3 pt-2">
              <Button variant="danger" full loading={loading} onClick={confirmCancel}>
                Confirmar cancelamento imediato
              </Button>
              <ButtonLink to="/app/perfil" variant="secondary" full>
                Manter minha assinatura
              </ButtonLink>
            </div>
          </>
        )}
      </main>
    </>
  );
}
