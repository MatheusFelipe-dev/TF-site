import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, HelpCircle, LogOut, Settings2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { subscriptionService } from '../../services/subscriptionService';
import { supportService } from '../../services/progressService';
import type { Consents } from '../../types';
import { Button } from '../../components/Button';
import { Alert, Badge, Card, Input, Textarea, Toggle } from '../../components/ui';
import { Modal } from '../../components/Modal';
import { formatBRL, formatDate } from '../../utils/format';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [savingConsent, setSavingConsent] = useState(false);
  const [consentSaved, setConsentSaved] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [ticketError, setTicketError] = useState<string>();
  const [sendingTicket, setSendingTicket] = useState(false);
  const [ticketProtocol, setTicketProtocol] = useState<string | null>(null);

  if (!user) return null;
  const sub = user.subscription;
  const plan = subscriptionService.getPlanSync(sub?.planId);

  async function toggleConsent(key: keyof Consents, value: boolean) {
    if (!user) return;
    setSavingConsent(true);
    setConsentSaved(false);
    try {
      await updateUser({ consents: { ...user.consents, [key]: value } });
      setConsentSaved(true);
    } finally {
      setSavingConsent(false);
    }
  }

  async function sendTicket(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (subject.trim().length < 3 || message.trim().length < 10) {
      setTicketError('Descreva o assunto e sua mensagem com pelo menos 10 caracteres.');
      return;
    }
    setSendingTicket(true);
    setTicketError(undefined);
    try {
      const res = await supportService.openTicket(user.id, subject.trim(), message.trim());
      setTicketProtocol(res.protocol);
      setSubject('');
      setMessage('');
    } finally {
      setSendingTicket(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-5 px-5 pt-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Conta e privacidade</p>
        <h1 className="mt-1 text-2xl font-bold text-ivory">{user.name}</h1>
        <p className="mt-0.5 text-sm text-muted">{user.email}</p>
      </header>

      {/* Dados da assinatura */}
      <Card>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CreditCard className="size-5 text-gold" aria-hidden />
            <h2 className="text-base font-bold text-ivory">Assinatura</h2>
          </div>
          {sub && (
            <Badge tone={sub.status === 'active' ? 'success' : 'warning'}>
              {sub.status === 'active' ? 'Ativa' : 'Cancelada (acesso vigente)'}
            </Badge>
          )}
        </div>

        {sub && plan ? (
          <>
            <dl className="mt-4 divide-y divide-line text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Plano</dt>
                <dd className="font-semibold text-ivory">
                  {plan.name} ({formatBRL(plan.price)})
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Início</dt>
                <dd className="font-semibold text-ivory">{formatDate(sub.startedAt)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">{sub.status === 'active' ? 'Próxima renovação' : 'Acesso disponível até'}</dt>
                <dd className="font-semibold text-ivory">{formatDate(sub.renewsAt)}</dd>
              </div>
              {sub.cancelProtocol && (
                <div className="flex justify-between py-2.5">
                  <dt className="text-muted">Protocolo</dt>
                  <dd className="font-mono text-xs font-semibold text-gold">{sub.cancelProtocol}</dd>
                </div>
              )}
            </dl>

            <div className="mt-4 border-t border-line pt-4">
              <Link
                to="/app/cancelamento"
                className="inline-flex min-h-11 w-full items-center justify-between rounded-2xl border border-line bg-surface-2 px-4 text-sm font-semibold text-ivory transition hover:border-gold/60"
              >
                <span>Gerenciar / Cancelar assinatura</span>
                <Settings2 className="size-4 text-gold" aria-hidden />
              </Link>
            </div>
          </>
        ) : (
          <p className="mt-3 text-sm text-muted">Nenhuma assinatura vinculada.</p>
        )}
      </Card>

      {/* Gerenciamento de consentimentos LGPD */}
      <Card>
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="size-5 text-gold" aria-hidden />
          <h2 className="text-base font-bold text-ivory">Preferências e consentimentos</h2>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Você tem controle total sobre nossas comunicações e pode alterar cada opção quando quiser.
        </p>

        <div className="mt-3 divide-y divide-line">
          <Toggle
            checked={user.consents.reminders}
            disabled={savingConsent}
            onChange={(v) => toggleConsent('reminders', v)}
            label="Lembretes de treino"
            description="Notificações gentis nos dias planejados da sua meta semanal."
          />
          <Toggle
            checked={user.consents.emailSummary}
            disabled={savingConsent}
            onChange={(v) => toggleConsent('emailSummary', v)}
            label="Resumo de progresso por e-mail"
            description="Receber seu resumo mensal de sessões concluídas."
          />
          <Toggle
            checked={user.consents.marketing}
            disabled={savingConsent}
            onChange={(v) => toggleConsent('marketing', v)}
            label="Novidades e conteúdos (marketing)"
            description="Comunicações opcionais sobre novos programas e eventos."
          />
        </div>

        {consentSaved && (
          <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-success" role="status">
            <CheckCircle2 className="size-3.5" aria-hidden /> Preferências atualizadas.
          </p>
        )}
      </Card>

      {/* Suporte e sessão */}
      <Card className="flex flex-col gap-3">
        <Button
          variant="secondary"
          full
          size="md"
          icon={<HelpCircle className="size-4 text-gold" aria-hidden />}
          onClick={() => {
            setTicketProtocol(null);
            setSupportOpen(true);
          }}
        >
          Abrir chamado de suporte
        </Button>

        <Button
          variant="ghost"
          full
          size="md"
          icon={<LogOut className="size-4" aria-hidden />}
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
        >
          Sair da conta
        </Button>
      </Card>

      <Modal
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        title="Suporte TEAM FOGAÇA"
        description="Fale com nossa equipe sobre dúvidas de treino, assinatura ou dados pessoais (LGPD)."
      >
        {ticketProtocol ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center" role="status">
            <CheckCircle2 className="size-10 text-success" aria-hidden />
            <p className="text-base font-bold text-ivory">Chamado registrado com sucesso</p>
            <p className="text-sm text-muted">
              Protocolo: <strong className="font-mono text-gold">{ticketProtocol}</strong>. Responderemos por e-mail em até 1 dia útil.
            </p>
            <Button full size="md" className="mt-2" onClick={() => setSupportOpen(false)}>
              Fechar
            </Button>
          </div>
        ) : (
          <form onSubmit={sendTicket} noValidate className="flex flex-col gap-4">
            {ticketError && <Alert tone="danger" live>{ticketError}</Alert>}
            <Input
              label="Assunto"
              placeholder="Ex.: Dúvida sobre adaptação de exercício"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
            <Textarea
              label="Como podemos ajudar?"
              placeholder="Conte com detalhes sua dúvida ou solicitação…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <Button type="submit" full size="md" loading={sendingTicket}>
              Enviar chamado
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
