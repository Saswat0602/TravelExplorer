import { useEffect, useRef } from 'react';

// Hook for managing intervals with cleanup
export function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  // Remember the latest callback
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval
  useEffect(() => {
    // Don't schedule if no delay is specified
    if (delay === null) {
      return;
    }

    const id = setInterval(() => savedCallback.current(), delay);

    return () => clearInterval(id);
  }, [delay]);
}

// Hook for managing timeouts with cleanup
export function useTimeout(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  // Remember the latest callback
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the timeout
  useEffect(() => {
    // Don't schedule if no delay is specified
    if (delay === null) {
      return;
    }

    const id = setTimeout(() => savedCallback.current(), delay);

    return () => clearTimeout(id);
  }, [delay]);
}

// Hook for managing multiple intervals
export function useIntervals(callbacks: Array<{ callback: () => void; delay: number | null }>) {
  const savedCallbacks = useRef(callbacks);

  // Remember the latest callbacks
  useEffect(() => {
    savedCallbacks.current = callbacks;
  }, [callbacks]);

  // Set up the intervals
  useEffect(() => {
    const intervals = savedCallbacks.current
      .filter(({ delay }) => delay !== null)
      .map(({ callback, delay }) => setInterval(callback, delay!));

    return () => {
      intervals.forEach(clearInterval);
    };
  }, [callbacks]);
}

// Hook for managing multiple timeouts
export function useTimeouts(callbacks: Array<{ callback: () => void; delay: number | null }>) {
  const savedCallbacks = useRef(callbacks);

  // Remember the latest callbacks
  useEffect(() => {
    savedCallbacks.current = callbacks;
  }, [callbacks]);

  // Set up the timeouts
  useEffect(() => {
    const timeouts = savedCallbacks.current
      .filter(({ delay }) => delay !== null)
      .map(({ callback, delay }) => setTimeout(callback, delay!));

    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, [callbacks]);
}

// Hook for managing a single interval with manual control
export function useControlledInterval() {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startInterval = (callback: () => void, delay: number) => {
    stopInterval();
    intervalRef.current = setInterval(callback, delay);
  };

  const stopInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopInterval();
    };
  }, []);

  return { startInterval, stopInterval };
}

// Hook for managing a single timeout with manual control
export function useControlledTimeout() {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const startTimeout = (callback: () => void, delay: number) => {
    stopTimeout();
    timeoutRef.current = setTimeout(callback, delay);
  };

  const stopTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTimeout();
    };
  }, []);

  return { startTimeout, stopTimeout };
} 