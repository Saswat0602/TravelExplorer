import { useCallback, useEffect, useRef, useState } from 'react';

interface UseAsyncOperationOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
  onFinally?: () => void;
  autoExecute?: boolean;
  dependencies?: any[];
}

interface UseAsyncOperationResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  execute: (...args: any[]) => Promise<T | null>;
  reset: () => void;
}

export function useAsyncOperation<T = any>(
  asyncFunction: (...args: any[]) => Promise<T>,
  options: UseAsyncOperationOptions<T> = {}
): UseAsyncOperationResult<T> {
  const {
    onSuccess,
    onError,
    onFinally,
    autoExecute = false,
    dependencies = []
  } = options;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const execute = useCallback(async (...args: any[]): Promise<T | null> => {
    // Cancel previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    if (!isMountedRef.current) {
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await asyncFunction(...args);
      
      if (!isMountedRef.current) {
        return null;
      }

      setData(result);
      onSuccess?.(result);
      return result;
    } catch (err) {
      if (!isMountedRef.current) {
        return null;
      }

      const error = err instanceof Error ? err : new Error(String(err));
      
      // Don't set error if request was aborted
      if (error.name !== 'AbortError') {
        setError(error);
        onError?.(error);
      }
      
      return null;
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
        onFinally?.();
      }
    }
  }, [asyncFunction, onSuccess, onError, onFinally]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  // Auto-execute if enabled
  useEffect(() => {
    if (autoExecute) {
      execute();
    }
  }, [autoExecute, execute, ...dependencies]);

  return {
    data,
    loading,
    error,
    execute,
    reset
  };
}

// Specialized hook for API calls
export function useApiCall<T = any>(
  apiFunction: (...args: any[]) => Promise<T>,
  options: UseAsyncOperationOptions<T> = {}
): UseAsyncOperationResult<T> {
  return useAsyncOperation(apiFunction, {
    onError: (error) => {
      console.error('API call failed:', error);
    },
    ...options
  });
}

// Hook for location operations
export function useLocationOperation<T = any>(
  locationFunction: (...args: any[]) => Promise<T>,
  options: UseAsyncOperationOptions<T> = {}
): UseAsyncOperationResult<T> {
  return useAsyncOperation(locationFunction, {
    onError: (error) => {
      console.error('Location operation failed:', error);
    },
    ...options
  });
}

// Hook for database operations
export function useDatabaseOperation<T = any>(
  dbFunction: (...args: any[]) => Promise<T>,
  options: UseAsyncOperationOptions<T> = {}
): UseAsyncOperationResult<T> {
  return useAsyncOperation(dbFunction, {
    onError: (error) => {
      console.error('Database operation failed:', error);
    },
    ...options
  });
} 