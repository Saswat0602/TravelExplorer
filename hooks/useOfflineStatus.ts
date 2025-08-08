import { useCallback } from 'react';
import { useGlobalAlert } from './useAlert';
import { useNetworkState } from './useOfflineManager';

export function useOfflineStatus() {
  const { isOnline, networkState, checkConnectivity } = useNetworkState();
  const { showWarningToast, showErrorToast } = useGlobalAlert();

  const handleOfflineAction = useCallback((action: () => void, fallbackMessage?: string) => {
    if (isOnline) {
      action();
    } else {
      const message = fallbackMessage || 'This action requires an internet connection.';
      showWarningToast(message);
    }
  }, [isOnline, showWarningToast]);

  const handleOfflineDataAccess = useCallback((dataKey: string, callback: () => void) => {
    if (isOnline) {
      callback();
    } else {
      showWarningToast('Using offline data. Some features may be limited.');
      callback(); // Still execute callback for offline data
    }
  }, [isOnline, showWarningToast]);

  const showOfflineMessage = useCallback((message?: string) => {
    const defaultMessage = 'You\'re currently offline. Some features may not be available.';
    showWarningToast(message || defaultMessage);
  }, [showWarningToast]);

  const showConnectionRestored = useCallback(() => {
    showWarningToast('Connection restored!');
  }, [showWarningToast]);

  const showConnectionLost = useCallback(() => {
    showErrorToast('Connection lost. You\'re now offline.');
  }, [showErrorToast]);

  return {
    // State
    isOnline,
    networkState,
    
    // Actions
    checkConnectivity,
    handleOfflineAction,
    handleOfflineDataAccess,
    
    // Messages
    showOfflineMessage,
    showConnectionRestored,
    showConnectionLost,
  };
} 