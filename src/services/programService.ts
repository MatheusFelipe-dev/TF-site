import type { CompletedSession, Program, ProgramId, WorkoutSession } from '../types';
import { PROGRAMS, SESSIONS } from '../mocks/programs';
import { ApiError, mock } from './api';

export const programService = {
  async listPrograms(): Promise<Program[]> {
    return mock(PROGRAMS, 250);
  },

  async getProgram(id: ProgramId): Promise<Program> {
    const p = PROGRAMS.find((x) => x.id === id);
    if (!p) throw new ApiError('Programa não encontrado', 404);
    return mock(p, 200);
  },

  async listSessions(programId: ProgramId): Promise<WorkoutSession[]> {
    return mock(SESSIONS.filter((x) => x.programId === programId), 200);
  },

  async getSession(id: string): Promise<WorkoutSession> {
    const session = SESSIONS.find((x) => x.id === id);
    if (!session) throw new ApiError('Treino não encontrado', 404);
    return mock(session, 250);
  },

  /** Próxima sessão da rotação A/B/C, com base no histórico concluído do programa. */
  async getNextSession(programId: ProgramId, history: CompletedSession[]): Promise<WorkoutSession> {
    const list = SESSIONS.filter((x) => x.programId === programId);
    const done = history.filter((h) => h.programId === programId && !h.interrupted).length;
    return mock(list[done % list.length], 200);
  },
};
