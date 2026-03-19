import { useCallback, useEffect, useRef, useState } from 'react';
import type { ApiState } from '../types/api';

/**
 * Generic API hook with error handling and loading states
 */
export function useApi<T>() {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  const execute = useCallback(async (apiCall: (signal: AbortSignal) => Promise<T>) => {
    // Cancel previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const result = await apiCall(controller.signal);
      
      // Only update if request wasn't aborted
      if (!controller.signal.aborted) {
        setState({ data: result, loading: false, error: null });
      }
    } catch (error) {
      // Only update if request wasn't aborted
      if (!controller.signal.aborted) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      }
    }
  }, []);

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    ...state,
    execute,
    reset
  };
}

/**
 * Debounced function hook
 */
export function useDebounce<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const timeoutRef = useRef<number | undefined>(undefined);

  const debouncedCallback = useCallback((...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = window.setTimeout(() => {
      callback(...args);
    }, delay);
  }, [callback, delay]) as T;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
}