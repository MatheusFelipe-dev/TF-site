/**
 * Helper de analytics.
 *
 * REGRA LGPD: nunca enviar respostas pessoais, e-mail, nome ou qualquer dado de saúde.
 * Somente identificadores técnicos (ID de etapa, programa, plano ou sessão) são aceitos —
 * qualquer outra chave é descartada e valores fora do padrão de ID são bloqueados.
 */
export type AnalyticsEvent =
  | 'quiz_start'
  | 'quiz_step'
  | 'quiz_complete'
  | 'offer_view'
  | 'checkout_start'
  | 'purchase'
  | 'first_session'
  | 'cancel';

export interface AnalyticsPayload {
  step_id?: string;
  program_id?: string;
  plan_id?: string;
  session_id?: string;
}

const ALLOWED_KEYS: Array<keyof AnalyticsPayload> = ['step_id', 'program_id', 'plan_id', 'session_id'];
const ID_PATTERN = /^[a-z0-9_-]{1,40}$/i;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function sanitize(payload: AnalyticsPayload = {}): AnalyticsPayload {
  const clean: AnalyticsPayload = {};
  for (const key of ALLOWED_KEYS) {
    const value = payload[key];
    if (typeof value === 'string' && ID_PATTERN.test(value)) clean[key] = value;
  }
  return clean;
}

export function track(event: AnalyticsEvent, payload?: AnalyticsPayload) {
  const data = { event, ...sanitize(payload), ts: Date.now() };
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(data);
  if (import.meta.env.DEV) console.info('[analytics]', data);
}
