import type { ProgramId, QuizAnswers } from '../types';
import { PROGRAMS } from '../mocks/programs';

export interface Recommendation {
  programId: ProgramId;
  reason: string;
  needsReview: boolean;
  reviewReasons: string[];
}

const BEGINNER = ['Nunca treinei', 'Retomando', 'Iniciante'];

function asString(v: string | string[] | undefined) {
  return typeof v === 'string' ? v : '';
}

/**
 * Regras de recomendação por prioridade (definidas no briefing do MVP).
 * A recomendação é comercial — a liberação final depende da anamnese.
 */
export function recommendProgram(answers: QuizAnswers): Recommendation {
  const goal = asString(answers.q04);
  const place = asString(answers.q05);
  const experience = asString(answers.q06);
  const equipment = Array.isArray(answers.q09) ? answers.q09 : [];

  let programId: ProgramId;
  let reason: string;

  if (BEGINNER.includes(experience) || goal === 'Começar a treinar') {
    programId = 'tf-start';
    reason = 'Você está começando ou retomando — o ideal é construir base com segurança.';
  } else if (place === 'Casa') {
    programId = 'tf-home';
    reason = 'Você prefere treinar em casa — treinos adaptados ao seu espaço e equipamentos.';
  } else if (goal === 'Força e massa muscular' && place === 'Academia') {
    programId = 'tf-strong';
    reason = 'Seu foco é força e você treina em academia — progressão de cargas estruturada.';
  } else if (goal === 'Condicionamento' || goal === 'Composição corporal') {
    programId = 'tf-shape';
    reason = 'Seu objetivo combina condicionamento e composição corporal.';
  } else if (goal === 'Força e massa muscular') {
    programId = 'tf-shape';
    reason = 'Força com estrutura versátil para treinar fora da academia.';
  } else {
    programId = 'tf-shape';
    reason = 'Um programa equilibrado que se adapta ao seu objetivo e ambiente.';
  }

  const reviewReasons: string[] = [];
  if (goal === 'Mobilidade') reviewReasons.push('Objetivo principal de mobilidade');
  if (experience === 'Avançada') reviewReasons.push('Nível avançado de experiência');

  const program = PROGRAMS.find((p) => p.id === programId);
  const hasEquipmentNeed = program && program.requiredEquipmentAny.length > 0 && place !== 'Academia';
  if (hasEquipmentNeed && !equipment.some((e) => program.requiredEquipmentAny.includes(e))) {
    reviewReasons.push('Equipamentos disponíveis diferentes dos previstos no programa');
  }
  if (place === 'Academia' && programId === 'tf-home') {
    reviewReasons.push('Ambiente diferente do previsto no programa');
  }

  return { programId, reason, needsReview: reviewReasons.length > 0, reviewReasons };
}
