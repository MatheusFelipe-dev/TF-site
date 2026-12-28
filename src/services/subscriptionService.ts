import type { Plan, PlanId, SubscriptionRow } from '../types';
import { PLANS, SEED_SUBSCRIPTIONS } from '../mocks/users';
import { ApiError, mock } from './api';
import { readSession, writeSession } from './storage';
import { getUsersDb, patchUserDb } from './authService';
import { addMonths, daysBetween, protocol } from '../utils/format';

export const subscriptionService = {
  async listPlans(): Promise<Plan[]> {
    return mock(PLANS, 200);
  },

  getPlanSync(id: string | null | undefined): Plan | undefined {
    return PLANS.find((p) => p.id === id);
  },

  // Plano "pago" no checkout simulado, aguardando criação da conta.
  getPendingPlan(): PlanId | null {
    return readSession<PlanId | null>('pendingPlan', null);
  },
  setPendingPlan(id: PlanId | null) {
    writeSession('pendingPlan', id);
  },

  /** Checkout simulado — no futuro será integrado ao gateway de pagamento. */
  async simulatePayment(planId: PlanId): Promise<{ transactionId: string }> {
    if (!PLANS.some((p) => p.id === planId)) throw new ApiError('Plano inválido');
    return mock({ transactionId: protocol() }, 1100);
  },

  async subscribe(userId: string, planId: PlanId) {
    const plan = PLANS.find((p) => p.id === planId)!;
    const now = new Date();
    const user = patchUserDb(userId, {
      subscription: { planId, status: 'active', startedAt: now.toISOString(), renewsAt: addMonths(now, plan.months).toISOString() },
      triageStatus: 'not_started',
    });
    return mock(user, 300);
  },

  isWithinWithdrawalPeriod(startedAt: string) {
    return daysBetween(new Date(startedAt), new Date()) <= 7;
  },

  async cancel(userId: string): Promise<{ protocol: string; endsAt: string; refund: boolean }> {
    const user = getUsersDb().find((u) => u.id === userId);
    if (!user?.subscription) throw new ApiError('Assinatura não encontrada', 404);
    const refund = this.isWithinWithdrawalPeriod(user.subscription.startedAt);
    const code = protocol();
    const endsAt = refund ? new Date().toISOString() : user.subscription.renewsAt;
    patchUserDb(userId, {
      subscription: { ...user.subscription, status: 'canceled', canceledAt: new Date().toISOString(), cancelProtocol: code, renewsAt: endsAt },
    });
    return mock({ protocol: code, endsAt, refund }, 700);
  },

  async listAll(): Promise<SubscriptionRow[]> {
    const fromUsers: SubscriptionRow[] = getUsersDb()
      .filter((u) => u.subscription)
      .map((u) => ({
        id: `sub-${u.id}`,
        customer: u.name,
        planId: u.subscription!.planId,
        status: u.subscription!.status,
        startedAt: u.subscription!.startedAt,
        renewsAt: u.subscription!.renewsAt,
        triageStatus: u.triageStatus ?? 'not_started',
      }));
    return mock([...fromUsers, ...SEED_SUBSCRIPTIONS], 350);
  },
};
