/**
 * useFetch Hook — Generic data-fetching hook with loading/error states
 * 
 * Provides a reusable pattern for any async data fetch.
 * 
 * LOGGING: Logs hook mount/unmount and fetch lifecycle
 * (initiation, success, failure) for observability.
 */

import { useState, useEffect, useCallback } from "react";
import { Log } from "../services/logService";

interface UseFetchReturn<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Generic data-fetching hook.
 * 
 * @param fetchFn - Async function that returns the data
 * @param label - Human-readable label for log messages (e.g., "users list")
 * @param autoFetch - Whether to fetch automatically on mount (default: true)
 */
export function useFetch<T>(
  fetchFn: () => Promise<T>,
  label: string,
  autoFetch: boolean = true
): UseFetchReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    // Log fetch initiation
    Log(
      "frontend",
      "debug",
      "hook",
      `useFetch: initiating fetch for "${label}"`
    );

    try {
      const result = await fetchFn();
      setData(result);

      // Log successful fetch
      Log(
        "frontend",
        "debug",
        "hook",
        `useFetch: successfully fetched "${label}" data`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Fetch failed";
      setError(message);

      // Log fetch failure
      Log(
        "frontend",
        "error",
        "hook",
        `useFetch: failed to fetch "${label}" — ${message}`
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchFn, label]);

  useEffect(() => {
    // Log hook mount
    Log(
      "frontend",
      "debug",
      "hook",
      `useFetch hook mounted for "${label}", autoFetch=${autoFetch}`
    );

    if (autoFetch) {
      fetchData();
    }

    return () => {
      // Log hook unmount
      Log(
        "frontend",
        "debug",
        "hook",
        `useFetch hook unmounted for "${label}"`
      );
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, isLoading, error, refetch: fetchData };
}
