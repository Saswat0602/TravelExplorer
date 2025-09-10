import { useEffect, useRef } from 'react';
import { Timeout } from '../types/utility.types';

// Hook for managing a single interval
export function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  // Remember the latest callback
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval
  useEffect(() => {
    if (delay !== null) {
      const id = setInterval(() => savedCallback.current(), delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}

// Hook for managing a single timeout
export function useTimeout(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  // Remember the latest callback
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the timeout
  useEffect(() => {
    if (delay !== null) {
      const id = setTimeout(() => savedCallback.current(), delay);

      return () => clearTimeout(id);
    }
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
  const intervalRef = useRef<Timeout | null>(null);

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
  const timeoutRef = useRef<Timeout | null>(null);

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