import NetInfo from '@react-native-community/netinfo';
import { useCallback, useEffect, useState } from 'react';
import { NetworkState, UseOfflineManagerReturn, UseNetworkStateReturn } from '../types/offline.types';

export function useOfflineManager(): UseOfflineManagerReturn {
  const [isOnline, setIsOnline] = useState(true);
  const [networkState, setNetworkState] = useState<NetworkState>({
    isConnected: true,
    isInternetReachable: true,
    type: 'wifi',
    isWifi: true,
    isCellular: false,
  });

  // Initialize network monitoring
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const newNetworkState: NetworkState = {
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable ?? false,
        type: state.type ?? 'unknown',
        isWifi: state.type === 'wifi',
        isCellular: state.type === 'cellular',
      };

      setNetworkState(newNetworkState);
      setIsOnline(newNetworkState.isConnected && newNetworkState.isInternetReachable);
    });

    // Initial check
    NetInfo.fetch().then(state => {
      const initialNetworkState: NetworkState = {
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable ?? false,
        type: state.type ?? 'unknown',
        isWifi: state.type === 'wifi',
        isCellular: state.type === 'cellular',
      };

      setNetworkState(initialNetworkState);
      setIsOnline(initialNetworkState.isConnected && initialNetworkState.isInternetReachable);
    });

    return () => unsubscribe();
  }, []);

  const checkConnectivity = useCallback(async (): Promise<boolean> => {
    try {
      const state = await NetInfo.fetch();
      const connected = (state.isConnected ?? false) && (state.isInternetReachable ?? false);
      setIsOnline(connected);
      return connected;
    } catch (error) {
      console.error('Network check failed:', error);
      setIsOnline(false);
      return false;
    }
  }, []);

  return {
    isOnline,
    networkState,
    checkConnectivity,
  };
}

// Convenience hook for network state only
export function useNetworkState() {
  const { isOnline, networkState, checkConnectivity } = useOfflineManager();
  
  return {
    isOnline,
    networkState,
    checkConnectivity,
  };
} 