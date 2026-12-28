// Tipos de domínio compartilhados. Espelham o futuro contrato da API REST.

export type Role = 'visitor' | 'member' | 'professional' | 'admin';

/** not_started: ainda não preencheu | review: aguardando CREF | urgent: sintomas de alerta | approved: liberada */
export type TriageStatus = 'not_started' | 'review' | 'urgent' | 'approved';

export type PlanId = 'mensal' | 'trimestral' | 'anual';
export type ProgramId = 'tf-start' | 'tf-home' | 'tf-shape' | 'tf-strong';
export type Level = 'Iniciante' | 'Intermediária' | 'Avançada';
export type Environment = 'Casa' | 'Academia' | 'Condomínio';
export type Effort = 'leve' | 'moderado' | 'intenso';

export interface Subscription {
  planId: PlanId;
  status: 'active' | 'canceled';
  startedAt: string; // ISO
  renewsAt: string; // ISO — também é a data de término do acesso após cancelamento
  canceledAt?: string;
  cancelProtocol?: string;
}

export interface Consents {
  reminders: boolean;
  emailSummary: boolean;
  marketing: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  cref?: string;
  subscription?: Subscription;
  triageStatus?: TriageStatus;
  programId?: ProgramId;
  weeklyGoal?: number;
  consents: Consents;
  createdAt: string;
}

export interface Plan {
  id: PlanId;
  name: string;
  price: number;
  months: number;
  periodLabel: string;
  billingLabel: string;
  renewalRule: string;
}

export interface Exercise {
  id: string;
  name: string;
  equipment: string;
  level: Level;
  status: 'ativo' | 'rascunho' | 'inativo';
  muscleGroup: string;
  alternativeId?: string;
  instructions: string[];
  videoUrl?: string | null;
}

export interface SessionExercise {
  exerciseId: string;
  sets: number;
  reps: string;
  restSeconds: number;
}

export interface WorkoutSession {
  id: string;
  programId: ProgramId;
  title: string;
  focus: string;
  durationMin: number;
  exercises: SessionExercise[];
}

export interface Program {
  id: ProgramId;
  name: string;
  weeks: number;
  tagline: string;
  description: string;
  levels: Level[];
  environments: Environment[];
  sessionMinutes: string;
  daysPerWeek: string;
  requiredEquipmentAny: string[];
}

export interface CompletedSession {
  id: string;
  userId: string;
  sessionId: string;
  programId: ProgramId;
  title: string;
  date: string; // ISO
  durationMin: number;
  effort?: Effort;
  interrupted?: boolean;
}

export type TriageAnswerValue = 'sim' | 'nao' | 'nao_sei';
export type TriageRisk = 'info' | 'condition' | 'urgent';

export interface TriageQuestion {
  id: string;
  category: string;
  label: string;
  short: string;
  risk: TriageRisk;
}

export interface TriageAnswer {
  value: TriageAnswerValue;
  details?: string;
}

export interface TriageSubmission {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  submittedAt: string;
  answers: Record<string, TriageAnswer>;
  status: TriageStatus;
  alerts: string[];
  reviewedBy?: string;
  reviewedAt?: string;
  notes?: string;
  programId?: ProgramId;
}

export interface SubscriptionRow {
  id: string;
  customer: string;
  planId: PlanId;
  status: 'active' | 'canceled';
  startedAt: string;
  renewsAt: string;
  triageStatus: TriageStatus;
}

export type QuizAnswers = Record<string, string | string[]>;
