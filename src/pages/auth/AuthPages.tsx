import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, FlaskConical, Mail, RotateCcw } from 'lucide-react';
import { TopBar } from '../../components/Navigation';
import { Button } from '../../components/Button';
import { Alert, Checkbox, Input } from '../../components/ui';
import { Logo } from '../../components/Logo';
import { homeFor, useAuth } from '../../contexts/AuthContext';
import { useQuiz } from '../../contexts/QuizContext';
import { QUICK_PROFILES, authService, type QuickProfile } from '../../services/authService';
import { subscriptionService } from '../../services/subscriptionService';
import { isValidEmail } from '../../utils/format';

function PasswordToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="grid size-11 place-items-center rounded-xl text-muted hover:text-ivory"
      aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
      aria-pressed={visible}
    >
      {visible ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
    </button>
  );
}

// ============================ LOGIN ============================
export function LoginPage() {
  const { login, quickLogin, resetPrototype } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const [quickLoading, setQuickLoading] = useState<QuickProfile | null>(null);
  const [resetDone, setResetDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!isValidEmail(email)) next.email = 'Digite um e-mail válido.';
    if (password.length < 6) next.password = 'A senha deve ter pelo menos 6 caracteres.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    try {
      const u = await login(email, password);
      navigate(from ?? homeFor(u), { replace: true });
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Não foi possível entrar.' });
      setLoading(false);
    }
  }

  async function quick(profile: QuickProfile) {
    setQuickLoading(profile);
    try {
      const u = await quickLogin(profile);
      navigate(homeFor(u), { replace: true });
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Erro no acesso rápido.' });
      setQuickLoading(null);
    }
  }

  return (
    <>
      <TopBar backTo="/" />
      <main id="conteudo" className="flex flex-1 flex-col px-5 pb-10">
        <div className="animate-fade-up pt-2">
          <Logo size={56} />
          <h1 className="mt-6 text-3xl font-bold text-ivory">Bem-vinda de volta</h1>
          <p className="mt-2 text-sm text-muted">Entre para continuar seu treino.</p>
        </div>

        <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-5">
          {errors.form && <Alert tone="danger" live>{errors.form}</Alert>}
          <Input label="E-mail" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} required />
          <Input
            label="Senha"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            required
            trailing={<PasswordToggle visible={show} onToggle={() => setShow((s) => !s)} />}
          />
          <Link to="/recuperar-senha" className="-mt-2 self-end rounded-lg px-1 py-2 text-sm font-semibold text-gold underline-offset-4 hover:underline">
            Esqueci minha senha
          </Link>
          <Button type="submit" full loading={loading}>
            Entrar
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Ainda não tem conta?{' '}
          <Link to="/quiz" className="font-semibold text-gold underline-offset-4 hover:underline">
            Descubra seu programa
          </Link>
        </p>

        {/* Bloco de testes do protótipo */}
        <section aria-labelledby="proto-title" className="mt-10 rounded-3xl border border-dashed border-line bg-surface/60 p-4">
          <h2 id="proto-title" className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
            <FlaskConical className="size-4 text-gold" aria-hidden /> Acesso rápido (Modo Protótipo)
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(Object.keys(QUICK_PROFILES) as QuickProfile[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => quick(key)}
                disabled={quickLoading !== null}
                className="flex min-h-16 flex-col items-start justify-center rounded-2xl border border-line bg-surface-2 px-3 py-2 text-left transition hover:border-gold/60 disabled:opacity-50"
              >
                <span className="text-sm font-semibold text-ivory">{quickLoading === key ? 'Entrando…' : QUICK_PROFILES[key].label}</span>
                <span className="text-[11px] leading-tight text-muted">{QUICK_PROFILES[key].description}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              resetPrototype();
              setResetDone(true);
            }}
            className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl px-2 text-xs font-semibold text-muted hover:text-ivory"
          >
            <RotateCcw className="size-3.5" aria-hidden /> Resetar dados do protótipo
          </button>
          {resetDone && <p className="px-2 text-xs text-success" role="status">Dados restaurados para o estado inicial.</p>}
        </section>
      </main>
    </>
  );
}

// ============================ CADASTRO ============================
export function RegisterPage() {
  const { register } = useAuth();
  const quiz = useQuiz();
  const navigate = useNavigate();
  const pendingPlanId = subscriptionService.getPendingPlan();
  const pendingPlan = subscriptionService.getPlanSync(pendingPlanId);
  const [form, setForm] = useState({ name: '', email: (quiz.answers.q17 as string) || '', password: '', confirm: '' });
  const [adult, setAdult] = useState(quiz.answers.q01 === 'Sim');
  const [terms, setTerms] = useState(Boolean(pendingPlan));
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = 'Informe seu nome completo.';
    if (!isValidEmail(form.email)) next.email = 'Digite um e-mail válido.';
    if (form.password.length < 8) next.password = 'Use pelo menos 8 caracteres.';
    else if (!/\d/.test(form.password) || !/[a-zA-Z]/.test(form.password)) next.password = 'Combine letras e números.';
    if (form.confirm !== form.password) next.confirm = 'As senhas não coincidem.';
    if (!adult) next.adult = 'A plataforma é exclusiva para maiores de 18 anos.';
    if (!terms) next.terms = 'É necessário aceitar os Termos e a Política de Privacidade.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const days = quiz.answers.q07 as string | undefined;
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        planId: pendingPlanId,
        programId: quiz.recommendation?.programId,
        weeklyGoal: days ? (days.startsWith('5') ? 5 : Number(days)) : 3,
        consents: {
          reminders: quiz.answers.q15 === 'Sim',
          emailSummary: Boolean(quiz.answers.q17),
          marketing: quiz.answers.q17_marketing === 'sim',
        },
      });
      subscriptionService.setPendingPlan(null);
      navigate(pendingPlanId ? '/triagem' : '/oferta', { replace: true });
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Não foi possível criar a conta.' });
      setLoading(false);
    }
  }

  return (
    <>
      <TopBar title="Criar conta" />
      <main id="conteudo" className="flex flex-1 flex-col px-5 pb-10 pt-6">
        {pendingPlan ? (
          <Alert tone="success" icon={<CheckCircle2 className="size-5 text-success" aria-hidden />} title="Pagamento simulado aprovado">
            Plano <strong>{pendingPlan.name}</strong>. Crie sua conta para preencher a anamnese e liberar seus treinos.
          </Alert>
        ) : (
          <Alert tone="info">
            Você ainda não escolheu um plano. Após criar a conta, mostraremos as opções de assinatura.
          </Alert>
        )}

        <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-5">
          {errors.form && <Alert tone="danger" live>{errors.form}</Alert>}
          <Input label="Nome completo" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} required />
          <Input label="E-mail" type="email" inputMode="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} required />
          <Input
            label="Senha"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            value={form.password}
            onChange={set('password')}
            error={errors.password}
            hint="Mínimo de 8 caracteres, com letras e números."
            required
            trailing={<PasswordToggle visible={show} onToggle={() => setShow((s) => !s)} />}
          />
          <Input label="Confirmar senha" type={show ? 'text' : 'password'} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} required />
          <Checkbox checked={adult} onChange={(e) => setAdult(e.target.checked)} error={errors.adult} label="Declaro ter 18 anos ou mais." />
          <Checkbox
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            error={errors.terms}
            label={<>Aceito os <Link to="/termos" target="_blank" className="font-semibold text-gold underline underline-offset-4">Termos de Uso</Link> e a <Link to="/privacidade" target="_blank" className="font-semibold text-gold underline underline-offset-4">Política de Privacidade</Link>.</>}
          />
          <Button type="submit" full loading={loading}>
            Criar conta
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">
          Já tem conta?{' '}
          <Link to="/login" className="font-semibold text-gold underline-offset-4 hover:underline">
            Entrar
          </Link>
        </p>
      </main>
    </>
  );
}

// ============================ RECUPERAR SENHA ============================
export function RecoverPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Digite um e-mail válido.');
      return;
    }
    setLoading(true);
    await authService.requestPasswordReset(email);
    setLoading(false);
    setSent(true);
  }

  return (
    <>
      <TopBar title="Recuperar senha" backTo="/login" />
      <main id="conteudo" className="flex flex-1 flex-col px-5 pb-10 pt-8">
        {sent ? (
          <div className="flex flex-1 flex-col items-center text-center" role="status">
            <span className="grid size-16 animate-pop place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
              <Mail className="size-7" aria-hidden />
            </span>
            <h1 className="mt-6 text-2xl font-bold text-ivory">Verifique seu e-mail</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Se houver uma conta associada a <strong className="text-ivory">{email}</strong>, você receberá um link para criar uma nova senha
              nos próximos minutos. Confira também a caixa de spam.
            </p>
            <Link to="/login" className="mt-8 w-full">
              <span className="sr-only">Voltar ao login</span>
            </Link>
            <Button full variant="secondary" className="mt-auto" onClick={() => history.back()}>
              Voltar ao login
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <div>
              <h1 className="text-2xl font-bold text-ivory">Esqueceu a senha?</h1>
              <p className="mt-2 text-sm text-muted">Informe o e-mail da sua conta e enviaremos um link de redefinição.</p>
            </div>
            <Input label="E-mail" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(undefined); }} error={error} required />
            <Button type="submit" full loading={loading}>
              Enviar link
            </Button>
          </form>
        )}
      </main>
    </>
  );
}
