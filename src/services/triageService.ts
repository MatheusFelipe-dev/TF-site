import type { ProgramId, TriageAnswer, TriageStatus, TriageSubmission, User } from '../types';
import { SEED_TRIAGES, TRIAGE_QUESTIONS } from '../mocks/triage';
import { ApiError, mock } from './api';
import { read, write } from './storage';
import { patchUserDb } from './authService';
import { uid } from '../utils/format';

function db(): TriageSubmission[] {
  return read<TriageSubmission[]>('triages', SEED_TRIAGES);
}
function save(list: TriageSubmission[]) {
  write('triages', list);
}

/**
 * Regras de bloqueio da anamnese:
 * - "Sim" em sintoma de alerta  -> urgent (orientação SAMU 192 + revisão profissional)
 * - "Sim" ou "Não sei" em condição/lesão/restrição -> review (revisão CREF)
 * - Tudo "Não" -> approved (liberação imediata)
 * A pergunta de histórico de atividade física é informativa e não bloqueia.
 */
export function evaluateTriage(answers: Record<string, TriageAnswer>): { status: TriageStatus; alerts: string[] } {
  const alerts: string[] = [];
  let urgent = false;
  for (const q of TRIAGE_QUESTIONS) {
    if (q.risk === 'info') continue;
    const v = answers[q.id]?.value;
    if (v === 'sim' || v === 'nao_sei') alerts.push(v === 'nao_sei' ? `${q.short} (não sabe)` : q.short);
    if (q.risk === 'urgent' && v === 'sim') urgent = true;
  }
  return { status: urgent ? 'urgent' : alerts.length ? 'review' : 'approved', alerts };
}

export const triageService = {
  async submit(user: User, answers: Record<string, TriageAnswer>): Promise<TriageSubmission> {
    const { status, alerts } = evaluateTriage(answers);
    const submission: TriageSubmission = {
      id: uid('tr'), userId: user.id, userName: user.name, userEmail: user.email,
      submittedAt: new Date().toISOString(), answers, status, alerts,
      ...(status === 'approved' ? { reviewedBy: 'Liberação automática', reviewedAt: new Date().toISOString() } : {}),
    };
    save([submission, ...db().filter((t) => t.userId !== user.id)]);
    patchUserDb(user.id, { triageStatus: status });
    return mock(submission, 700);
  },

  async getByUser(userId: string): Promise<TriageSubmission | null> {
    return mock(db().find((t) => t.userId === userId) ?? null, 200);
  },

  async listPending(): Promise<TriageSubmission[]> {
    const list = db().filter((t) => t.status === 'review' || t.status === 'urgent');
    // Urgentes primeiro, depois por data (mais antigas primeiro).
    list.sort((a, b) => (a.status === b.status ? a.submittedAt.localeCompare(b.submittedAt) : a.status === 'urgent' ? -1 : 1));
    return mock(list, 350);
  },

  async listReviewed(): Promise<TriageSubmission[]> {
    return mock(db().filter((t) => t.status === 'approved' && t.reviewedBy && t.reviewedBy !== 'Liberação automática'), 250);
  },

  async approve(id: string, data: { reviewer: string; notes: string; programId: ProgramId }): Promise<TriageSubmission> {
    const list = db();
    const idx = list.findIndex((t) => t.id === id);
    if (idx < 0) throw new ApiError('Ficha não encontrada', 404);
    list[idx] = { ...list[idx], status: 'approved', reviewedBy: data.reviewer, reviewedAt: new Date().toISOString(), notes: data.notes, programId: data.programId };
    save(list);
    patchUserDb(list[idx].userId, { triageStatus: 'approved', programId: data.programId });
    return mock(list[idx], 600);
  },
};
