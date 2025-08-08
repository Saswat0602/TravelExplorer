import { useCallback, useEffect, useRef, useState } from 'react';
import { databaseService } from '../database';
import { createError, ErrorSeverity, ErrorType } from '../utils/errorHandler';

interface OfflineQueueItem {
  id: string;
  action: string;
  data: any;
  timestamp: number;
  retryCount: number;
  maxRetries: number;
}

interface NetworkState {
  isConnected: boolean;
  isInternetReachable: boolean;
  type: string;
  isWifi: boolean;
  isCellular: boolean;
}

interface OfflineManagerState {
  isOnline: boolean;
  offlineQueue: OfflineQueueItem[];
  syncInProgress: boolean;
  lastSync: number | null;
}

interface UseOfflineManagerReturn {
  // State
  isOnline: boolean;
  offlineQueue: OfflineQueueItem[];
  syncInProgress: boolean;
  lastSync: number | null;
  networkState: NetworkState;
  
  // Actions
  checkConnectivity: () => Promise<boolean>;
  addToOfflineQueue: (action: string, data: any) => Promise<string>;
  clearOfflineQueue: () => Promise<void>;
  syncOfflineQueue: () => Promise<void>;
  
  // Data management
  saveOfflineData: <T>(key: string, data: T) => Promise<void>;
  getOfflineData: <T>(key: string) => Promise<T | null>;
  isDataAvailableOffline: (key: string) => Promise<boolean>;
  
  // API wrapper
  withOfflineSupport: <T>(
    apiCall: () => Promise<T>,
    offlineDataKey?: string,
    queueAction?: { action: string; data: any }
  ) => Promise<T>;
  
  // Statistics
  getQueueStatus: () => {
    totalItems: number;
    pendingItems: number;
    lastSync: number | null;
  };
}

export function useOfflineManager(): UseOfflineManagerReturn {
  const [state, setState] = useState<OfflineManagerState>({
    isOnline: true,
    offlineQueue: [],
    syncInProgress: false,
    lastSync: null,
  });

  const [networkState, setNetworkState] = useState<NetworkState>({
    isConnected: true,
    isInternetReachable: true,
    type: 'wifi',
    isWifi: true,
    isCellular: false,
  });

  const isInitialized = useRef(false);
  const connectivityCheckInterval = useRef<NodeJS.Timeout | null>(null);

  // Initialize offline manager
  useEffect(() => {
    if (!isInitialized.current) {
      initializeOfflineManager();
      isInitialized.current = true;
    }

    // Set up periodic connectivity checks
    connectivityCheckInterval.current = setInterval(() => {
      checkConnectivity();
    }, 30000); // Check every 30 seconds

    return () => {
      if (connectivityCheckInterval.current) {
        clearInterval(connectivityCheckInterval.current);
      }
    };
  }, []);

  const initializeOfflineManager = useCallback(async () => {
    try {
      await loadOfflineQueue();
      await checkConnectivity();
      console.log('✅ useOfflineManager initialized');
    } catch (error) {
      console.error('❌ Failed to initialize useOfflineManager:', error);
    }
  }, []);

  const checkConnectivity = useCallback(async (): Promise<boolean> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch('https://httpbin.org/status/200', {
        method: 'HEAD',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      const isConnected = response.ok;
      
      updateNetworkState(isConnected);
      return isConnected;
    } catch (error) {
      updateNetworkState(false);
      return false;
    }
  }, []);

  const updateNetworkState = useCallback((isOnline: boolean) => {
    const wasOnline = state.isOnline;
    
    setState(prev => ({ ...prev, isOnline }));
    setNetworkState({
      isConnected: isOnline,
      isInternetReachable: isOnline,
      type: isOnline ? 'wifi' : 'none',
      isWifi: isOnline,
      isCellular: false,
    });

    if (wasOnline && !isOnline) {
      console.log('📱 Device went offline');
    } else if (!wasOnline && isOnline) {
      console.log('📱 Device came online');
      syncOfflineQueue();
    }
  }, [state.isOnline]);

  const loadOfflineQueue = useCallback(async () => {
    try {
      const settings = await databaseService.getAppSettings(1);
      if (settings && settings.offlineQueue) {
        setState(prev => ({
          ...prev,
          offlineQueue: settings.offlineQueue,
          lastSync: settings.lastUpdated || null,
        }));
        console.log(`📱 Loaded ${settings.offlineQueue.length} offline queue items`);
      }
    } catch (error) {
      console.error('❌ Failed to load offline queue:', error);
    }
  }, []);

  const saveOfflineQueue = useCallback(async (queue: OfflineQueueItem[]) => {
    try {
      await databaseService.saveAppSettings(1, {
        offlineQueue: queue,
        lastUpdated: Date.now()
      });
    } catch (error) {
      console.error('❌ Failed to save offline queue:', error);
    }
  }, []);

  const generateId = useCallback((): string => {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  const addToOfflineQueue = useCallback(async (action: string, data: any): Promise<string> => {
    const queueItem: OfflineQueueItem = {
      id: generateId(),
      action,
      data,
      timestamp: Date.now(),
      retryCount: 0,
      maxRetries: 3,
    };

    setState(prev => {
      const newQueue = [...prev.offlineQueue, queueItem];
      saveOfflineQueue(newQueue);
      return { ...prev, offlineQueue: newQueue };
    });
    
    console.log(`📝 Added to offline queue: ${action}`);
    return queueItem.id;
  }, [generateId, saveOfflineQueue]);

  const processQueueItem = useCallback(async (item: OfflineQueueItem): Promise<void> => {
    // This would integrate with your actual API calls
    // For now, simulate processing
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Example processing based on action type
    switch (item.action) {
      case 'save_trip':
        // await tripService.createTrip(item.data);
        break;
      case 'save_place':
        // await placeService.savePlace(item.data);
        break;
      case 'update_user':
        // await userService.updateUser(item.data);
        break;
      default:
        throw new Error(`Unknown action type: ${item.action}`);
    }
  }, []);

  const syncOfflineQueue = useCallback(async () => {
    if (state.syncInProgress || state.offlineQueue.length === 0) {
      return;
    }

    setState(prev => ({ ...prev, syncInProgress: true }));
    console.log(`🔄 Syncing ${state.offlineQueue.length} offline actions...`);

    const queueToProcess = [...state.offlineQueue];
    const successfulItems: string[] = [];
    const failedItems: OfflineQueueItem[] = [];

    for (const item of queueToProcess) {
      try {
        await processQueueItem(item);
        successfulItems.push(item.id);
      } catch (error) {
        console.error(`❌ Failed to process offline item ${item.id}:`, error);
        
        if (item.retryCount < item.maxRetries) {
          item.retryCount++;
          failedItems.push(item);
        } else {
          console.error(`❌ Item ${item.id} exceeded max retries`);
        }
      }
    }

    // Update queue with failed items
    setState(prev => {
      const newState = { ...prev, offlineQueue: failedItems, syncInProgress: false };
      saveOfflineQueue(failedItems);
      return newState;
    });

    console.log(`✅ Synced ${successfulItems.length} items, ${failedItems.length} failed`);
  }, [state.offlineQueue, state.syncInProgress, processQueueItem, saveOfflineQueue]);

  const clearOfflineQueue = useCallback(async () => {
    setState(prev => ({ ...prev, offlineQueue: [] }));
    await saveOfflineQueue([]);
    console.log('🗑️ Offline queue cleared');
  }, [saveOfflineQueue]);

  const saveOfflineData = useCallback(async <T>(key: string, data: T): Promise<void> => {
    try {
      const settings = await databaseService.getAppSettings(1) || {};
      settings[key] = data;
      settings.lastUpdated = Date.now();
      await databaseService.saveAppSettings(1, settings);
    } catch (error) {
      console.error(`❌ Failed to save offline data for ${key}:`, error);
    }
  }, []);

  const getOfflineData = useCallback(async <T>(key: string): Promise<T | null> => {
    try {
      const settings = await databaseService.getAppSettings(1);
      return settings && settings[key] ? settings[key] : null;
    } catch (error) {
      console.error(`❌ Failed to get offline data for ${key}:`, error);
      return null;
    }
  }, []);

  const isDataAvailableOffline = useCallback(async (key: string): Promise<boolean> => {
    try {
      const settings = await databaseService.getAppSettings(1);
      return settings && settings[key] !== undefined;
    } catch {
      return false;
    }
  }, []);

  const withOfflineSupport = useCallback(async <T>(
    apiCall: () => Promise<T>,
    offlineDataKey?: string,
    queueAction?: { action: string; data: any }
  ): Promise<T> => {
    if (state.isOnline) {
      try {
        const result = await apiCall();
        
        // Save result for offline access if key provided
        if (offlineDataKey) {
          await saveOfflineData(offlineDataKey, result);
        }
        
        return result;
      } catch (error) {
        // If API call fails and we have offline data, return it
        if (offlineDataKey) {
          const offlineData = await getOfflineData<T>(offlineDataKey);
          if (offlineData) {
            console.log(`📱 Using offline data for ${offlineDataKey}`);
            return offlineData;
          }
        }
        throw error;
      }
    } else {
      // Device is offline
      if (offlineDataKey) {
        const offlineData = await getOfflineData<T>(offlineDataKey);
        if (offlineData) {
          console.log(`📱 Using offline data for ${offlineDataKey}`);
          return offlineData;
        }
      }

      // Add to offline queue if action provided
      if (queueAction) {
        await addToOfflineQueue(queueAction.action, queueAction.data);
      }

      // Create offline error
      const offlineError = createError(
        'Device is offline. Please check your internet connection.',
        'useOfflineManager',
        ErrorSeverity.MEDIUM
      );
      offlineError.type = ErrorType.NETWORK;
      offlineError.retryable = true;
      
      throw offlineError;
    }
  }, [state.isOnline, saveOfflineData, getOfflineData, addToOfflineQueue]);

  const getQueueStatus = useCallback(() => {
    return {
      totalItems: state.offlineQueue.length,
      pendingItems: state.offlineQueue.filter(item => item.retryCount < item.maxRetries).length,
      lastSync: state.lastSync,
    };
  }, [state.offlineQueue, state.lastSync]);

  return {
    // State
    isOnline: state.isOnline,
    offlineQueue: state.offlineQueue,
    syncInProgress: state.syncInProgress,
    lastSync: state.lastSync,
    networkState,
    
    // Actions
    checkConnectivity,
    addToOfflineQueue,
    clearOfflineQueue,
    syncOfflineQueue,
    
    // Data management
    saveOfflineData,
    getOfflineData,
    isDataAvailableOffline,
    
    // API wrapper
    withOfflineSupport,
    
    // Statistics
    getQueueStatus,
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

// Convenience hook for offline queue only
export function useOfflineQueue() {
  const { 
    offlineQueue, 
    syncInProgress, 
    lastSync, 
    addToOfflineQueue, 
    clearOfflineQueue, 
    syncOfflineQueue,
    getQueueStatus 
  } = useOfflineManager();
  
  return {
    offlineQueue,
    syncInProgress,
    lastSync,
    addToOfflineQueue,
    clearOfflineQueue,
    syncOfflineQueue,
    getQueueStatus,
  };
} 