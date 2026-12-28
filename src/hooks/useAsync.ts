import { useCallback, useEffect, useRef, useState } from 'react';
import { track, type AnalyticsEvent, type AnalyticsPayload } from '../utils/analytics';

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/** Executa uma função assíncrona de serviço e expõe loading/erro/recarregar. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<AsyncState<T>>({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((e: unknown) => alive && setState({ data: null, loading: false, error: e instanceof Error ? e.message : 'Erro inesperado' }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setData = useCallback((data: T) => setState((s) => ({ ...s, data })), []);
  return { ...state, reload, setData };
}

/** Dispara um evento de analytics apenas uma vez por montagem (seguro no StrictMode). */
export function useTrackOnce(event: AnalyticsEvent, payload?: AnalyticsPayload, enabled = true) {
  const sent = useRef(false);
  useEffect(() => {
    if (!enabled || sent.current) return;
    sent.current = true;
    track(event, payload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);
}
