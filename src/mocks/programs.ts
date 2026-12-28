import type { Program, WorkoutSession } from '../types';

export const PROGRAMS: Program[] = [
  {
    id: 'tf-start',
    name: 'TF Start',
    weeks: 4,
    tagline: 'Construa sua base com segurança',
    description:
      'Para quem nunca treinou ou está retomando. Movimentos fundamentais, técnica e constância em sessões curtas.',
    levels: ['Iniciante'],
    environments: ['Casa', 'Academia', 'Condomínio'],
    sessionMinutes: '15–25 min',
    daysPerWeek: '2–3x/semana',
    requiredEquipmentAny: [],
  },
  {
    id: 'tf-home',
    name: 'TF Home',
    weeks: 8,
    tagline: 'Treino completo no seu espaço',
    description:
      'Força e condicionamento em casa ou no condomínio, com peso corporal, elásticos e halteres leves.',
    levels: ['Iniciante', 'Intermediária'],
    environments: ['Casa', 'Condomínio'],
    sessionMinutes: '20–30 min',
    daysPerWeek: '3–4x/semana',
    requiredEquipmentAny: [],
  },
  {
    id: 'tf-shape',
    name: 'TF Shape',
    weeks: 8,
    tagline: 'Condicionamento e composição corporal',
    description:
      'Combinação de força e circuitos metabólicos com progressão semanal clara para quem já tem base.',
    levels: ['Intermediária'],
    environments: ['Academia', 'Condomínio', 'Casa'],
    sessionMinutes: '30–40 min',
    daysPerWeek: '3–4x/semana',
    requiredEquipmentAny: ['Halteres', 'Elásticos'],
  },
  {
    id: 'tf-strong',
    name: 'TF Strong',
    weeks: 12,
    tagline: 'Força e massa muscular na academia',
    description:
      'Periodização de 12 semanas com foco em força, hipertrofia e progressão de cargas registrada.',
    levels: ['Intermediária', 'Avançada'],
    environments: ['Academia'],
    sessionMinutes: '40–45 min',
    daysPerWeek: '4x/semana',
    requiredEquipmentAny: ['Máquinas', 'Halteres'],
  },
];

const s = (exerciseId: string, sets: number, reps: string, restSeconds: number) => ({ exerciseId, sets, reps, restSeconds });

export const SESSIONS: WorkoutSession[] = [
  // TF Start
  { id: 'start-a', programId: 'tf-start', title: 'Fundamentos A', focus: 'Corpo inteiro', durationMin: 20,
    exercises: [s('ex-002', 2, '10', 60), s('ex-010', 2, '10', 60), s('ex-005', 2, '12', 45), s('ex-018', 2, '20 s', 45), s('ex-021', 2, '45 s', 30)] },
  { id: 'start-b', programId: 'tf-start', title: 'Fundamentos B', focus: 'Mobilidade e core', durationMin: 15,
    exercises: [s('ex-025', 2, '8', 30), s('ex-024', 2, '6 por lado', 30), s('ex-019', 2, '8 por lado', 45), s('ex-008', 2, '8 por lado', 60)] },
  { id: 'start-c', programId: 'tf-start', title: 'Fundamentos C', focus: 'Força básica', durationMin: 25,
    exercises: [s('ex-001', 3, '10', 60), s('ex-009', 3, '8', 60), s('ex-007', 2, '8 por lado', 60), s('ex-017', 2, '20 s', 45), s('ex-020', 2, '30 s', 45)] },
  // TF Home
  { id: 'home-a', programId: 'tf-home', title: 'Inferiores em casa', focus: 'Pernas e glúteos', durationMin: 30,
    exercises: [s('ex-001', 3, '12', 60), s('ex-007', 3, '10 por lado', 60), s('ex-005', 3, '15', 45), s('ex-017', 3, '30 s', 45), s('ex-020', 3, '40 s', 45)] },
  { id: 'home-b', programId: 'tf-home', title: 'Superiores + core', focus: 'Braços, costas e abdômen', durationMin: 25,
    exercises: [s('ex-009', 3, '10', 60), s('ex-013', 3, '12', 60), s('ex-016', 3, '12', 45), s('ex-019', 3, '10 por lado', 45), s('ex-018', 2, '30 s', 45)] },
  { id: 'home-c', programId: 'tf-home', title: 'Circuito leve', focus: 'Condicionamento', durationMin: 25,
    exercises: [s('ex-020', 3, '40 s', 30), s('ex-001', 3, '15', 30), s('ex-026', 3, '8', 45), s('ex-005', 3, '15', 30), s('ex-021', 3, '60 s', 30)] },
  // TF Shape
  { id: 'shape-a', programId: 'tf-shape', title: 'Inferiores e glúteos', focus: 'Força de membros inferiores', durationMin: 40,
    exercises: [s('ex-003', 4, '12', 75), s('ex-022', 3, '10', 75), s('ex-006', 3, '12', 60), s('ex-007', 3, '10 por lado', 60), s('ex-017', 3, '40 s', 45)] },
  { id: 'shape-b', programId: 'tf-shape', title: 'Superiores e core', focus: 'Empurrar e puxar', durationMin: 35,
    exercises: [s('ex-011', 4, '10', 75), s('ex-012', 4, '12', 75), s('ex-015', 3, '10', 60), s('ex-019', 3, '12 por lado', 45)] },
  { id: 'shape-c', programId: 'tf-shape', title: 'Condicionamento', focus: 'Circuito metabólico', durationMin: 30,
    exercises: [s('ex-026', 4, '10', 45), s('ex-020', 4, '45 s', 30), s('ex-003', 3, '15', 45), s('ex-012', 3, '12', 45), s('ex-017', 3, '40 s', 30)] },
  // TF Strong
  { id: 'strong-a', programId: 'tf-strong', title: 'Força inferiores', focus: 'Quadríceps e glúteos', durationMin: 45,
    exercises: [s('ex-004', 4, '8–10', 120), s('ex-027', 3, '8 por lado', 90), s('ex-028', 4, '8–10', 120), s('ex-023', 3, '12', 60)] },
  { id: 'strong-b', programId: 'tf-strong', title: 'Força superiores', focus: 'Peito, costas e ombros', durationMin: 40,
    exercises: [s('ex-011', 4, '8–10', 90), s('ex-014', 4, '8–10', 90), s('ex-015', 3, '10', 75), s('ex-012', 3, '10', 75)] },
  { id: 'strong-c', programId: 'tf-strong', title: 'Posterior e core', focus: 'Cadeia posterior', durationMin: 40,
    exercises: [s('ex-022', 4, '8–10', 120), s('ex-006', 4, '10', 90), s('ex-019', 3, '12 por lado', 45), s('ex-017', 3, '45 s', 45)] },
];
