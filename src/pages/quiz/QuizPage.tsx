import { useEffect, useRef, useState, type FormEvent, type MutableRefObject } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Clock, HeartHandshake, Lock, ShieldAlert, Stethoscope } from 'lucide-react';
import { useQuiz } from '../../contexts/QuizContext';
import { QUIZ_QUESTIONS, TOTAL_QUESTIONS, type QuizQuestion } from '../../mocks/quiz';
import { Button, ButtonLink } from '../../components/Button';
import { Alert, Checkbox, Input, ProgressBar } from '../../components/ui';
import { Logo } from '../../components/Logo';
import { track } from '../../utils/analytics';
import { cn, isValidEmail } from '../../utils/format';

export default function QuizPage() {
  const quiz = useQuiz();
  if (quiz.stage === 'blocked' || (quiz.stage === 'question' && quiz.isUnderage && quiz.step > 0)) return <UnderageScreen />;
  if (quiz.stage === 'intro') return <QuizIntro />;
  return <QuizQuestionScreen />;
}

function QuizIntro() {
  const quiz = useQuiz();
  const hasProgress = Object.keys(quiz.answers).length > 0 && !quiz.isUnderage;

  function start(fresh: boolean) {
    if (fresh) quiz.reset();
    track('quiz_start');
    quiz.setStep(fresh ? 0 : quiz.step);
  }

  return (
    <main id="conteudo" className="flex flex-1 flex-col px-5 pb-8 pt-6">
      <Link to="/" className="self-start rounded-xl" aria-label="Voltar para a página inicial">
        <Logo size={44} />
      </Link>
      <div className="mt-10 animate-fade-up">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Quiz do programa</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight text-ivory">Vamos descobrir o melhor ponto de partida para você</h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          São {TOTAL_QUESTIONS} perguntas rápidas sobre seu objetivo, rotina e preferências.
        </p>
      </div>

      <ul className="mt-8 flex flex-col gap-3">
        <li className="flex gap-3 rounded-2xl border border-line bg-surface p-4">
          <Clock className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
          <p className="text-sm text-muted"><strong className="text-ivory">Leva cerca de 2 minutos.</strong> Você pode voltar e alterar respostas a qualquer momento.</p>
        </li>
        <li className="flex gap-3 rounded-2xl border border-line bg-surface p-4">
          <Stethoscope className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
          <p className="text-sm text-muted"><strong className="text-ivory">Não é avaliação clínica nem prescrição.</strong> É uma recomendação comercial de programa. A liberação do treino depende de uma anamnese após o cadastro.</p>
        </li>
        <li className="flex gap-3 rounded-2xl border border-line bg-surface p-4">
          <Lock className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
          <p className="text-sm text-muted"><strong className="text-ivory">Privacidade:</strong> não pedimos dados de saúde aqui. Suas respostas ficam no seu navegador e não são enviadas para ferramentas de análise. <Link to="/privacidade" className="font-semibold text-gold underline underline-offset-4">Saiba mais</Link>.</p>
        </li>
      </ul>

      <div className="mt-auto flex flex-col gap-3 pt-10">
        {hasProgress ? (
          <>
            <Button full onClick={() => start(false)}>Continuar de onde parei</Button>
            <Button full variant="ghost" size="md" onClick={() => start(true)}>Recomeçar do zero</Button>
          </>
        ) : (
          <Button full onClick={() => start(true)}>Começar</Button>
        )}
      </div>
    </main>
  );
}

function QuizQuestionScreen() {
  const quiz = useQuiz();
  const navigate = useNavigate();
  const q = QUIZ_QUESTIONS[quiz.step];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const advancing = useRef<number | null>(null);

  // Move o foco para o título a cada pergunta (leitores de tela anunciam a nova etapa).
  useEffect(() => {
    headingRef.current?.focus();
    return () => {
      if (advancing.current) window.clearTimeout(advancing.current);
    };
  }, [quiz.step]);

  function goNext(id: string, value: string | string[]) {
    track('quiz_step', { step_id: id });
    if (id === 'q01' && value === 'Não') {
      quiz.setStage('blocked');
      return;
    }
    if (quiz.editing) {
      quiz.finishEditing();
      navigate('/resultado');
      return;
    }
    if (quiz.step >= TOTAL_QUESTIONS - 1) {
      track('quiz_complete');
      navigate('/resultado');
      return;
    }
    quiz.setStep(quiz.step + 1);
  }

  function back() {
    if (quiz.editing) {
      quiz.finishEditing();
      navigate('/resultado');
      return;
    }
    if (quiz.step === 0) quiz.setStage('intro');
    else quiz.setStep(quiz.step - 1);
  }

  return (
    <main id="conteudo" className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 bg-ink/95 px-3 pb-4 pt-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <button type="button" onClick={back} className="inline-flex min-h-12 items-center gap-2 rounded-full px-3 text-sm font-semibold text-ivory transition hover:bg-white/5">
            <ArrowLeft className="size-5" aria-hidden /> Voltar
          </button>
          <p className="ml-auto pr-3 text-sm font-semibold text-muted" aria-live="polite">
            Pergunta <span className="text-ivory">{quiz.step + 1}</span> de {TOTAL_QUESTIONS}
          </p>
        </div>
        <ProgressBar className="mt-3" value={quiz.step + 1} max={TOTAL_QUESTIONS} label="Progresso do quiz" />
      </header>

      <div key={q.id} className="flex flex-1 animate-fade-up flex-col px-5 pb-8 pt-4">
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold leading-snug text-ivory focus:outline-none">
          {q.title}
        </h1>
        {q.helper && <p className="mt-2 text-sm leading-relaxed text-muted">{q.helper}</p>}

        {q.type === 'single' && <SingleChoice q={q} onAnswered={goNext} advancingRef={advancing} />}
        {q.type === 'multi' && <MultiChoice q={q} onAnswered={goNext} />}
        {q.type === 'email' && <EmailStep onAnswered={goNext} />}
      </div>
    </main>
  );
}

function OptionButton({ selected, label, onClick, multi }: { selected: boolean; label: string; onClick: () => void; multi?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'flex min-h-14 w-full items-center gap-4 rounded-2xl border px-5 py-3 text-left text-base font-medium transition-all duration-200 active:scale-[0.99]',
        selected ? 'border-gold bg-gold/10 text-ivory shadow-[0_0_0_1px_var(--color-gold)]' : 'border-line bg-surface text-ivory/90 hover:border-gold/50 hover:bg-surface-2',
      )}
    >
      <span
        className={cn(
          'grid size-6 shrink-0 place-items-center border-2 transition-colors',
          multi ? 'rounded-md' : 'rounded-full',
          selected ? 'border-gold bg-gold text-ink' : 'border-muted/50',
        )}
        aria-hidden
      >
        {selected && <Check className="size-4" strokeWidth={3} />}
      </span>
      <span className="flex-1">{label}</span>
    </button>
  );
}

function SingleChoice({ q, onAnswered, advancingRef }: {
  q: QuizQuestion; onAnswered: (id: string, v: string) => void; advancingRef: MutableRefObject<number | null>;
}) {
  const quiz = useQuiz();
  const current = quiz.answers[q.id] as string | undefined;

  function select(option: string) {
    quiz.setAnswer(q.id, option);
    if (advancingRef.current) window.clearTimeout(advancingRef.current);
    // Breve pausa para a usuária ver a seleção antes de avançar.
    advancingRef.current = window.setTimeout(() => onAnswered(q.id, option), 260);
  }

  return (
    <>
      <fieldset className="mt-8">
        <legend className="sr-only">{q.title}</legend>
        <div className="flex flex-col gap-3">
          {q.options!.map((o) => (
            <OptionButton key={o} label={o} selected={current === o} onClick={() => select(o)} />
          ))}
        </div>
      </fieldset>
      {current && (
        <div className="mt-auto pt-8">
          <Button full variant="secondary" onClick={() => onAnswered(q.id, current)}>
            Continuar
          </Button>
        </div>
      )}
    </>
  );
}

function MultiChoice({ q, onAnswered }: { q: QuizQuestion; onAnswered: (id: string, v: string[]) => void }) {
  const quiz = useQuiz();
  const current = (quiz.answers[q.id] as string[] | undefined) ?? [];

  function toggle(option: string) {
    let next: string[];
    if (current.includes(option)) next = current.filter((x) => x !== option);
    else if (option === q.exclusiveOption) next = [option];
    else next = [...current.filter((x) => x !== q.exclusiveOption), option];
    quiz.setAnswer(q.id, next);
  }

  return (
    <>
      <fieldset className="mt-8">
        <legend className="sr-only">{q.title}</legend>
        <div className="flex flex-col gap-3">
          {q.options!.map((o) => (
            <OptionButton key={o} multi label={o} selected={current.includes(o)} onClick={() => toggle(o)} />
          ))}
        </div>
      </fieldset>
      <div className="mt-auto pt-8">
        <Button full disabled={!current.length} onClick={() => onAnswered(q.id, current)}>
          {current.length ? `Continuar (${current.length} selecionado${current.length > 1 ? 's' : ''})` : 'Selecione ao menos uma opção'}
        </Button>
      </div>
    </>
  );
}

function EmailStep({ onAnswered }: { onAnswered: (id: string, v: string) => void }) {
  const quiz = useQuiz();
  const [email, setEmail] = useState((quiz.answers.q17 as string) ?? '');
  const [marketing, setMarketing] = useState(quiz.answers.q17_marketing === 'sim');
  const [error, setError] = useState<string>();

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      setError('Informe um e-mail ou toque em “Pular”.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Digite um e-mail válido, por exemplo: nome@email.com');
      return;
    }
    quiz.setAnswer('q17', email.trim());
    quiz.setAnswer('q17_marketing', marketing ? 'sim' : 'nao');
    onAnswered('q17', email.trim());
  }

  function skip() {
    quiz.setAnswer('q17', '');
    quiz.setAnswer('q17_marketing', 'nao');
    onAnswered('q17', '');
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 flex flex-1 flex-col">
      <Input
        label="Seu e-mail (opcional)"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="nome@email.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setError(undefined);
          if (!e.target.value) setMarketing(false);
        }}
        error={error}
      />
      <Checkbox
        className="mt-4"
        checked={marketing}
        disabled={!email.trim()}
        onChange={(e) => setMarketing(e.target.checked)}
        label={<>Aceito receber novidades e conteúdos da TEAM FOGAÇA por e-mail. <span className="text-muted">(Opcional, separado do envio do resumo. Cancele quando quiser.)</span></>}
      />
      <div className="mt-auto flex flex-col gap-3 pt-8">
        <Button type="submit" full>
          Enviar resumo e ver resultado
        </Button>
        <Button full variant="ghost" size="md" onClick={skip}>
          Pular e ver resultado
        </Button>
      </div>
    </form>
  );
}

function UnderageScreen() {
  const quiz = useQuiz();
  const navigate = useNavigate();
  return (
    <main id="conteudo" className="flex flex-1 flex-col items-center px-6 pb-10 pt-16 text-center">
      <span className="grid size-20 animate-pop place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
        <HeartHandshake className="size-9" aria-hidden />
      </span>
      <h1 className="mt-8 text-2xl font-bold text-ivory">Obrigada pelo interesse!</h1>
      <p className="mt-3 text-base leading-relaxed text-muted">
        A TEAM FOGAÇA / FITNESS é uma plataforma <strong className="text-ivory">exclusiva para maiores de 18 anos</strong>. Por isso, não podemos
        seguir com a recomendação ou a assinatura.
      </p>
      <Alert tone="info" className="mt-8 text-left" icon={<ShieldAlert className="size-5 text-gold" aria-hidden />}>
        Para começar a se exercitar com segurança, converse com seus responsáveis e procure orientação de um profissional de Educação Física
        ou da escola.
      </Alert>
      <div className="mt-auto flex w-full flex-col gap-3 pt-10">
        <ButtonLink to="/" full variant="secondary" onClick={() => quiz.reset()}>
          Voltar ao início
        </ButtonLink>
        <Button
          full
          variant="ghost"
          size="md"
          onClick={() => {
            quiz.setAnswer('q01', '');
            quiz.setStep(0);
            navigate('/quiz');
          }}
        >
          Marquei a opção errada
        </Button>
      </div>
    </main>
  );
}
