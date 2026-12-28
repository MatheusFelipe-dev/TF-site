import type { CompletedSession, Plan, SubscriptionRow, User } from '../types';
import { addDays, addMonths } from '../utils/format';

export const RESPONSIBLE_PROFESSIONAL = {
  name: 'Prof.ª Camila Fogaça',
  cref: 'CREF 000000-G/SP',
  note: 'Registro fictício para fins de protótipo',
};

export const PLANS: Plan[] = [
  { id: 'mensal', name: 'Mensal', price: 49.9, months: 1, periodLabel: 'por mês', billingLabel: 'cobrado mensalmente',
    renewalRule: 'Renova automaticamente todo mês pelo mesmo valor até você cancelar.' },
  { id: 'trimestral', name: 'Trimestral', price: 119.9, months: 3, periodLabel: 'a cada 3 meses', billingLabel: 'total cobrado a cada 3 meses',
    renewalRule: 'Renova automaticamente a cada 3 meses pelo mesmo valor até você cancelar.' },
  { id: 'anual', name: 'Anual', price: 359.9, months: 12, periodLabel: 'a cada 12 meses', billingLabel: 'total cobrado a cada 12 meses',
    renewalRule: 'Renova automaticamente a cada 12 meses pelo mesmo valor até você cancelar.' },
];

const now = new Date();
const iso = (d: Date) => d.toISOString();

export const SEED_USERS: User[] = [
  {
    id: 'u-ana', name: 'Ana Paula Silva', email: 'ana@teamfogaca.app', role: 'member', triageStatus: 'not_started', programId: 'tf-start', weeklyGoal: 3,
    subscription: { planId: 'mensal', status: 'active', startedAt: iso(addDays(now, -1)), renewsAt: iso(addMonths(addDays(now, -1), 1)) },
    consents: { reminders: true, emailSummary: false, marketing: false }, createdAt: iso(addDays(now, -1)),
  },
  {
    id: 'u-bia', name: 'Beatriz Fogaça', email: 'beatriz@teamfogaca.app', role: 'member', triageStatus: 'approved', programId: 'tf-home', weeklyGoal: 4,
    subscription: { planId: 'anual', status: 'active', startedAt: iso(addDays(now, -40)), renewsAt: iso(addMonths(addDays(now, -40), 12)) },
    consents: { reminders: true, emailSummary: true, marketing: false }, createdAt: iso(addDays(now, -40)),
  },
  {
    id: 'u-pro', name: 'Camila Fogaça', email: 'camila@teamfogaca.app', role: 'professional', cref: RESPONSIBLE_PROFESSIONAL.cref,
    consents: { reminders: false, emailSummary: false, marketing: false }, createdAt: iso(addDays(now, -365)),
  },
  {
    id: 'u-admin', name: 'Equipe Admin', email: 'admin@teamfogaca.app', role: 'admin',
    consents: { reminders: false, emailSummary: false, marketing: false }, createdAt: iso(addDays(now, -365)),
  },
];

const titles: Record<string, string> = { 'home-a': 'Inferiores em casa', 'home-b': 'Superiores + core', 'home-c': 'Circuito leve' };
const historyPlan: Array<[number, string, CompletedSession['effort']]> = [
  [1, 'home-c', 'moderado'], [3, 'home-b', 'leve'], [5, 'home-a', 'moderado'], [8, 'home-c', 'intenso'],
  [10, 'home-b', 'moderado'], [12, 'home-a', 'leve'], [15, 'home-c', 'moderado'], [17, 'home-b', 'moderado'],
  [22, 'home-a', 'leve'], [26, 'home-b', 'leve'], [31, 'home-a', 'leve'],
];

export const SEED_HISTORY: CompletedSession[] = historyPlan.map(([d, sessionId, effort], i) => ({
  id: `cs-seed-${i}`, userId: 'u-bia', sessionId, programId: 'tf-home', title: titles[sessionId], effort,
  date: iso(addDays(now, -d)), durationMin: sessionId === 'home-a' ? 30 : 25,
}));

export const SEED_SUBSCRIPTIONS: SubscriptionRow[] = [
  { id: 'sub-2001', customer: 'Fernanda L.', planId: 'anual', status: 'active', startedAt: iso(addDays(now, -120)), renewsAt: iso(addDays(now, 245)), triageStatus: 'approved' },
  { id: 'sub-2002', customer: 'Gabriela M.', planId: 'mensal', status: 'active', startedAt: iso(addDays(now, -12)), renewsAt: iso(addDays(now, 18)), triageStatus: 'approved' },
  { id: 'sub-2003', customer: 'Helena T.', planId: 'trimestral', status: 'canceled', startedAt: iso(addDays(now, -70)), renewsAt: iso(addDays(now, 20)), triageStatus: 'approved' },
  { id: 'sub-2004', customer: 'Isabela R.', planId: 'trimestral', status: 'active', startedAt: iso(addDays(now, -30)), renewsAt: iso(addDays(now, 60)), triageStatus: 'approved' },
  { id: 'sub-2005', customer: 'Carla M.', planId: 'mensal', status: 'active', startedAt: iso(addDays(now, 0)), renewsAt: iso(addDays(now, 30)), triageStatus: 'review' },
  { id: 'sub-2006', customer: 'Daniela R.', planId: 'anual', status: 'active', startedAt: iso(addDays(now, -1)), renewsAt: iso(addDays(now, 364)), triageStatus: 'review' },
  { id: 'sub-2007', customer: 'Elaine P.', planId: 'mensal', status: 'active', startedAt: iso(addDays(now, -2)), renewsAt: iso(addDays(now, 28)), triageStatus: 'urgent' },
  { id: 'sub-2008', customer: 'Juliana S.', planId: 'mensal', status: 'canceled', startedAt: iso(addDays(now, -45)), renewsAt: iso(addDays(now, -15)), triageStatus: 'approved' },
];
