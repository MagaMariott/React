import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Wraps a write request with pending / error state.
 * @param {(...args: any[]) => Promise<any>} action service function
 * @returns {{run: (...args: any[]) => Promise<any>, pending: boolean, error: Error|null, reset: () => void}}
 *   run resolves with the result, or with undefined when the request failed (see error)
 */
export function useMutation(action) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const actionRef = useRef(action);
  actionRef.current = action;
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(async (...args) => {
    setPending(true);
    setError(null);
    try {
      return await actionRef.current(...args);
    } catch (failure) {
      if (mounted.current) setError(failure);
      return undefined;
    } finally {
      if (mounted.current) setPending(false);
    }
  }, []);

  const reset = useCallback(() => setError(null), []);

  return { run, pending, error, reset };
}
