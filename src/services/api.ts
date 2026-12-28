/**
 * Camada base de serviços.
 *
 * Hoje todas as funções resolvem dados mockados (persistidos em localStorage para a demo).
 * Para conectar à API REST (Railway + PostgreSQL), defina VITE_API_URL e troque
 * as implementações de cada serviço por chamadas a `http()` mantendo as mesmas assinaturas.
 */
export const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? '';
export const USE_MOCKS = !API_BASE_URL;

export function delay(ms = 300) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/** Simula latência de rede e devolve uma cópia (evita mutação acidental do "banco"). */
export async function mock<T>(value: T, ms = 300): Promise<T> {
  await delay(ms);
  return structuredClone(value);
}

export class ApiError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/** Cliente HTTP pronto para o back-end real. */
export async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('tf:token');
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) throw new ApiError((await res.text()) || res.statusText, res.status);
  return (await res.json()) as T;
}
