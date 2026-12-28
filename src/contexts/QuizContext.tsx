import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { QuizAnswers } from '../types';
import { readSession, writeSession } from '../services/storage';
import { recommendProgram, type Recommendation } from '../utils/recommendation';
import { QUIZ_QUESTIONS } from '../mocks/quiz';

export type QuizStage = 'intro' | 'question' | 'blocked';

interface QuizState {
  answers: QuizAnswers;
  step: number;
  stage: QuizStage;
  editing: boolean;
}

interface QuizContextValue extends QuizState {
  setAnswer: (id: string, value: string | string[]) => void;
  setStep: (step: number) => void;
  setStage: (stage: QuizStage) => void;
  editQuestion: (index: number) => void;
  finishEditing: () => void;
  reset: () => void;
  isComplete: boolean;
  isUnderage: boolean;
  recommendation: Recommendation | null;
}

const INITIAL: QuizState = { answers: {}, step: 0, stage: 'intro', editing: false };
const QuizContext = createContext<QuizContextValue | null>(null);

export function QuizProvider({ children }: { children: ReactNode }) {
  // Respostas ficam só no sessionStorage do navegador (não são enviadas a analytics).
  const [state, setState] = useState<QuizState>(() => readSession('quiz', INITIAL));

  useEffect(() => {
    writeSession('quiz', state);
  }, [state]);

  const setAnswer = useCallback((id: string, value: string | string[]) => {
    setState((s) => ({ ...s, answers: { ...s.answers, [id]: value } }));
  }, []);
  const setStep = useCallback((step: number) => setState((s) => ({ ...s, step, stage: 'question' })), []);
  const setStage = useCallback((stage: QuizStage) => setState((s) => ({ ...s, stage })), []);
  const editQuestion = useCallback((index: number) => setState((s) => ({ ...s, step: index, stage: 'question', editing: true })), []);
  const finishEditing = useCallback(() => setState((s) => ({ ...s, editing: false })), []);
  const reset = useCallback(() => setState(INITIAL), []);

  const isUnderage = state.answers.q01 === 'Não';
  const isComplete = !isUnderage && QUIZ_QUESTIONS.filter((q) => q.type !== 'email').every((q) => {
    const v = state.answers[q.id];
    return Array.isArray(v) ? v.length > 0 : Boolean(v);
  });
  const recommendation = useMemo(() => (isComplete ? recommendProgram(state.answers) : null), [isComplete, state.answers]);

  const value = useMemo(
    () => ({ ...state, setAnswer, setStep, setStage, editQuestion, finishEditing, reset, isComplete, isUnderage, recommendation }),
    [state, setAnswer, setStep, setStage, editQuestion, finishEditing, reset, isComplete, isUnderage, recommendation],
  );

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useQuiz() {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error('useQuiz deve ser usado dentro de <QuizProvider>');
  return ctx;
}
