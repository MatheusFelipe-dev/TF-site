import type { Consents, PlanId, ProgramId, User } from '../types';
import { SEED_USERS } from '../mocks/users';
import { ApiError, mock } from './api';
import { read, write } from './storage';
import { addMonths, uid } from '../utils/format';

export type QuickProfile = 'member_pending' | 'member_active' | 'professional' | 'admin';

export const QUICK_PROFILES: Record<QuickProfile, { userId: string; label: string; description: string }> = {
  member_pending: { userId: 'u-ana', label: 'Assinante', description: 'Triagem pendente' },
  member_active: { userId: 'u-bia', label: 'Assinante', description: 'Acesso ativo' },
  professional: { userId: 'u-pro', label: 'Profissional', description: 'CREF · revisão de anamnese' },
  admin: { userId: 'u-admin', label: 'Admin', description: 'Catálogo e assinaturas' },
};

// ---- "Banco" mockado -------------------------------------------------------
export function getUsersDb(): User[] {
  return read<User[]>('users', SEED_USERS);
}
export function saveUsersDb(users: User[]) {
  write('users', users);
}
export function patchUserDb(id: string, patch: Partial<User>): User | null {
  const users = getUsersDb();
  const idx = users.findIndex((u) => u.id === id);
  if (idx < 0) return null;
  users[idx] = { ...users[idx], ...patch };
  saveUsersDb(users);
  return users[idx];
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  planId?: PlanId | null;
  programId?: ProgramId;
  weeklyGoal?: number;
  consents: Consents;
}

export const authService = {
  getCurrentUserSync(): User | null {
    const id = read<string | null>('session', null);
    return id ? getUsersDb().find((u) => u.id === id) ?? null : null;
  },

  async login(email: string, password: string): Promise<User> {
    const user = getUsersDb().find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    // Mock: qualquer senha com 6+ caracteres é aceita para contas existentes.
    if (!user || password.length < 6) {
      await mock(null, 500);
      throw new ApiError('E-mail ou senha incorretos. Verifique os dados e tente novamente.', 401);
    }
    write('session', user.id);
    return mock(user, 500);
  },

  async quickLogin(profile: QuickProfile): Promise<User> {
    const user = getUsersDb().find((u) => u.id === QUICK_PROFILES[profile].userId);
    if (!user) throw new ApiError('Perfil de teste não encontrado. Use “Resetar dados do protótipo”.', 404);
    write('session', user.id);
    return mock(user, 250);
  },

  async register(input: RegisterInput): Promise<User> {
    const users = getUsersDb();
    if (users.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase())) {
      await mock(null, 400);
      throw new ApiError('Já existe uma conta com este e-mail. Tente entrar ou recuperar a senha.', 409);
    }
    const now = new Date();
    const user: User = {
      id: uid('u'),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      role: 'member',
      triageStatus: 'not_started',
      programId: input.programId ?? 'tf-start',
      weeklyGoal: input.weeklyGoal ?? 3,
      consents: input.consents,
      createdAt: now.toISOString(),
      subscription: input.planId
        ? { planId: input.planId, status: 'active', startedAt: now.toISOString(),
            renewsAt: addMonths(now, input.planId === 'mensal' ? 1 : input.planId === 'trimestral' ? 3 : 12).toISOString() }
        : undefined,
    };
    saveUsersDb([...users, user]);
    write('session', user.id);
    return mock(user, 600);
  },

  async logout(): Promise<void> {
    write('session', null);
    await mock(null, 100);
  },

  async updateUser(id: string, patch: Partial<User>): Promise<User> {
    const user = patchUserDb(id, patch);
    if (!user) throw new ApiError('Usuária não encontrada', 404);
    return mock(user, 250);
  },

  async requestPasswordReset(email: string): Promise<void> {
    void email; // Mock: nunca revela se o e-mail existe (boa prática de segurança).
    await mock(null, 700);
  },
};
