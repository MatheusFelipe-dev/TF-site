import type { CompletedSession, Effort, WorkoutSession } from '../types';
import { SEED_HISTORY } from '../mocks/users';
import { mock } from './api';
import { read, write } from './storage';
import { protocol, uid } from '../utils/format';

function db(): CompletedSession[] {
  return read<CompletedSession[]>('history', SEED_HISTORY);
}
function save(list: CompletedSession[]) {
  write('history', list);
}

export const progressService = {
  async listHistory(userId: string): Promise<CompletedSession[]> {
    const list = db().filter((h) => h.userId === userId).sort((a, b) => b.date.localeCompare(a.date));
    return mock(list, 250);
  },

  async completeSession(userId: string, session: WorkoutSession, effort?: Effort): Promise<{ record: CompletedSession; isFirst: boolean }> {
    const all = db();
    const isFirst = !all.some((h) => h.userId === userId && !h.interrupted);
    const record: CompletedSession = {
      id: uid('cs'), userId, sessionId: session.id, programId: session.programId, title: session.title,
      date: new Date().toISOString(), durationMin: session.durationMin, effort,
    };
    save([record, ...all]);
    return mock({ record, isFirst }, 500);
  },

  async interruptSession(userId: string, session: WorkoutSession): Promise<CompletedSession> {
    const record: CompletedSession = {
      id: uid('cs'), userId, sessionId: session.id, programId: session.programId, title: session.title,
      date: new Date().toISOString(), durationMin: 0, interrupted: true,
    };
    save([record, ...db()]);
    return mock(record, 400);
  },
};

export const supportService = {
  async openTicket(userId: string, subject: string, message: string): Promise<{ protocol: string }> {
    const tickets = read<Array<{ userId: string; subject: string; message: string; protocol: string; at: string }>>('tickets', []);
    const code = protocol();
    write('tickets', [...tickets, { userId, subject, message, protocol: code, at: new Date().toISOString() }]);
    return mock({ protocol: code }, 600);
  },
};
