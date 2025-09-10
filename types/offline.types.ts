export interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean;
  type: string;
  isWifi: boolean;
  isCellular: boolean;
}

export interface UseOfflineManagerReturn {
  // State
  isOnline: boolean;
  networkState: NetworkState;
  
  // Actions
  checkConnectivity: () => Promise<boolean>;
}

export interface UseNetworkStateReturn {
  isOnline: boolean;
  networkState: NetworkState;
  checkConnectivity: () => Promise<boolean>;
}
