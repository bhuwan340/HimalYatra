import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Generic data-fetching hook.
 *
 * @param {() => Promise<any>} fetcher  — must return the data (services already unwrap)
 * @param {Array} deps                  — refetch when these change
 * @param {object} opts                 — { enabled, initialData }
 * @returns {{ data, loading, error, refetch, setData }}
 */
export function useApi(fetcher, deps = [], opts = {}) {
  const { enabled = true, initialData = null } = opts;
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current();
      setData(result);
      return result;
    } catch (err) {
      setError(err?.message || 'Something went wrong');
      setData(initialData);
      return null;
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (enabled) load();
  }, [load, enabled]);

  return { data, loading, error, refetch: load, setData };
}

/** Simple loading-state helper for mutations (create/update/delete). */
export function useMutation(fn) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fn(...args);
        return { ok: true, data: result };
      } catch (err) {
        setError(err?.message || 'Something went wrong');
        return { ok: false, error: err };
      } finally {
        setLoading(false);
      }
    },
    [fn]
  );

  return { run, loading, error };
}
