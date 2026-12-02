import { useCallback, useEffect, useRef, useState } from "react";
import { fetchCached, isFresh, readCache, subscribeInvalidation } from "../services/queryCache.js";

function initialState(key, enabled) {
  const cached = enabled ? readCache(key) : null;
  return {
    key,
    data: cached ? cached.data : undefined,
    dataKey: cached ? key : null,
    error: null,
    loading: enabled && !cached,
    updatedAt: cached ? cached.updatedAt : null,
    fromCache: Boolean(cached),
  };
}

/**
 * The data-fetching hook: loading / error / data for one GET request.
 *
 * @param {string} key the request URL; a new key means a new request
 * @param {() => Promise<any>} fetcher service function that performs the request
 * @param {{enabled?: boolean, keepPrevious?: boolean}} [options]
 *   keepPrevious keeps the last page on screen while the next one loads
 * @returns {{data: any, error: Error|null, loading: boolean, fetching: boolean, isPrevious: boolean,
 *            updatedAt: number|null, fromCache: boolean, refetch: () => void}}
 *   isPrevious is true while `data` still belongs to the previous key (keepPrevious)
 */
export function useQuery(key, fetcher, { enabled = true, keepPrevious = false } = {}) {
  const [state, setState] = useState(() => initialState(key, enabled));
  const [fetching, setFetching] = useState(false);
  // Always call the newest fetcher without making it a dependency of the effect.
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  // Each run gets a number. An answer is used only if its number is still the latest,
  // so a slow answer to an older request can never overwrite a newer one.
  const latestRun = useRef(0);

  const run = useCallback(
    (force) => {
      latestRun.current += 1;
      const runId = latestRun.current;
      const cached = readCache(key);

      if (!force && isFresh(cached)) {
        setState({
          key,
          data: cached.data,
          dataKey: key,
          error: null,
          loading: false,
          updatedAt: cached.updatedAt,
          fromCache: true,
        });
        setFetching(false);
        return;
      }

      setFetching(true);
      setState((current) => {
        const sameKey = current.key === key;
        const hasData = current.data !== undefined && (sameKey || keepPrevious);
        return {
          ...current,
          key,
          data: hasData ? current.data : undefined,
          dataKey: hasData ? current.dataKey : null,
          error: null,
          loading: !hasData,
        };
      });

      fetchCached(key, () => fetcherRef.current(), { force }).then(
        (result) => {
          if (runId !== latestRun.current) return;
          setState({
            key,
            data: result.data,
            dataKey: key,
            error: null,
            loading: false,
            updatedAt: result.updatedAt,
            fromCache: result.fromCache,
          });
          setFetching(false);
        },
        (error) => {
          if (runId !== latestRun.current) return;
          setState((current) => ({ ...current, key, error, loading: false }));
          setFetching(false);
        },
      );
    },
    [key, keepPrevious],
  );

  // Fetch when the key changes. Leaving the page or changing the key retires the run.
  useEffect(() => {
    if (!enabled) return undefined;
    run(false);
    return () => {
      latestRun.current += 1;
    };
  }, [enabled, run]);

  // Refetch when a mutation invalidated this key.
  useEffect(() => {
    if (!enabled) return undefined;
    return subscribeInvalidation((wasInvalidated) => {
      if (wasInvalidated(key)) run(true);
    });
  }, [enabled, key, run]);

  const refetch = useCallback(() => run(true), [run]);

  // While the key has just changed, state still describes the previous key for one render.
  const current = state.key === key || keepPrevious ? state : initialState(key, enabled);
  return { ...current, isPrevious: current.data !== undefined && current.dataKey !== key, fetching, refetch };
}
