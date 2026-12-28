import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, Pencil, RotateCcw, Sparkles, UserCheck } from 'lucide-react';
import { useQuiz } from '../../contexts/QuizContext';
import { QUIZ_QUESTIONS } from '../../mocks/quiz';
import { PROGRAMS } from '../../mocks/programs';
import { TopBar } from '../../components/Navigation';
import { Button, ButtonLink } from '../../components/Button';
import { Alert, Badge, Card } from '../../components/ui';
import { ProgramSummary } from '../../components/Brand';

export default function ResultPage() {
  const quiz = useQuiz();
  const navigate = useNavigate();

  if (quiz.isUnderage) return <Navigate to="/quiz" replace />;
  if (!quiz.isComplete || !quiz.recommendation) return <Navigate to="/quiz" replace />;

  const rec = quiz.recommendation;
  const program = PROGRAMS.find((p) => p.id === rec.programId)!;

  function edit(index: number) {
    quiz.editQuestion(index);
    navigate('/quiz');
  }

  function format(id: string) {
    const v = quiz.answers[id];
    if (id === 'q17') return v ? `${v}${quiz.answers.q17_marketing === 'sim' ? ' · aceitou novidades' : ''}` : 'Não informado';
    return Array.isArray(v) ? v.join(', ') : v || '—';
  }

  return (
    <>
      <TopBar title="Seu resultado" backTo="/" />
      <main id="conteudo" className="flex flex-1 flex-col gap-6 px-5 pb-10 pt-6">
        <section className="animate-fade-up text-center">
          <span className="mx-auto grid size-16 animate-pop place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
            <Sparkles className="size-7" aria-hidden />
          </span>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-gold">Programa recomendado</p>
          <h1 className="mt-2 text-3xl font-bold text-ivory">{program.name}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{rec.reason}</p>
        </section>

        <Card tone="gold" className="animate-fade-up [animation-delay:80ms]">
          <ProgramSummary program={program} />
        </Card>

        {rec.needsReview && (
          <Alert tone="warning" icon={<UserCheck className="size-5 text-warning" aria-hidden />} title="Plano com ajuste personalizado">
            Pelo seu perfil, um Profissional de Educação Física (CREF) vai ajustar o plano após a anamnese.
            <ul className="mt-2 list-disc pl-5">
              {rec.reviewReasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </Alert>
        )}

        <Alert tone="info" icon={<ClipboardCheck className="size-5 text-gold" aria-hidden />} title="Antes de treinar">
          Esta é uma recomendação inicial, não uma prescrição. A <strong>liberação dos treinos depende da anamnese</strong> (questionário de saúde)
          que você preenche logo após a assinatura.
        </Alert>

        <section aria-labelledby="resumo-title">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="resumo-title" className="text-lg font-bold text-ivory">Resumo das suas respostas</h2>
            <Badge>Editável</Badge>
          </div>
          <Card className="p-0">
            <ul className="divide-y divide-line">
              {QUIZ_QUESTIONS.map((q, i) => (
                <li key={q.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-muted">{q.summaryLabel}</p>
                    <p className="truncate text-sm font-semibold text-ivory">{format(q.id)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => edit(i)}
                    className="grid size-11 shrink-0 place-items-center rounded-full text-muted transition hover:bg-white/5 hover:text-gold"
                    aria-label={`Editar resposta: ${q.summaryLabel}`}
                  >
                    <Pencil className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <div className="sticky bottom-0 -mx-5 mt-2 flex flex-col gap-2 border-t border-line bg-ink/95 px-5 pb-safe pt-4 backdrop-blur-md">
          <ButtonLink to="/oferta" full icon={<ArrowRight className="order-last size-5" aria-hidden />}>
            Ver planos de assinatura
          </ButtonLink>
          <Button
            variant="ghost"
            size="md"
            full
            icon={<RotateCcw className="size-4" aria-hidden />}
            onClick={() => {
              quiz.reset();
              navigate('/quiz');
            }}
          >
            Refazer quiz
          </Button>
        </div>
      </main>
    </>
  );
}
