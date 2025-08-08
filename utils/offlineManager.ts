import { databaseService } from '../database';
import { createError, ErrorSeverity, ErrorType } from './errorHandler';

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

class OfflineManager {
  private static instance: OfflineManager;
  private isOnline: boolean = true;
  private offlineQueue: OfflineQueueItem[] = [];
  private listeners: Set<(isOnline: boolean) => void> = new Set();
  private syncInProgress: boolean = false;
  private readonly maxRetries = 3;

  static getInstance(): OfflineManager {
    if (!OfflineManager.instance) {
      OfflineManager.instance = new OfflineManager();
    }
    return OfflineManager.instance;
  }

  async initialize(): Promise<void> {
    try {
      // Load offline queue from database
      await this.loadOfflineQueue();
      
      // Check initial network state (simplified)
      await this.checkNetworkState();
      
      console.log('✅ OfflineManager initialized');
    } catch (error) {
      console.error('❌ Failed to initialize OfflineManager:', error);
    }
  }

  // Simplified network state checking
  private async checkNetworkState(): Promise<void> {
    try {
      // Try to make a simple API call to check connectivity
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch('https://httpbin.org/status/200', {
        method: 'HEAD',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      this.updateNetworkState(true);
    } catch (error) {
      this.updateNetworkState(false);
    }
  }

  // Manual network state update
  updateNetworkState(isOnline: boolean): void {
    const wasOnline = this.isOnline;
    this.isOnline = isOnline;

    if (wasOnline && !this.isOnline) {
      console.log('📱 Device went offline');
      this.notifyListeners(false);
    } else if (!wasOnline && this.isOnline) {
      console.log('📱 Device came online');
      this.notifyListeners(true);
      this.syncOfflineQueue();
    }
  }

  private notifyListeners(isOnline: boolean): void {
    this.listeners.forEach(listener => {
      try {
        listener(isOnline);
      } catch (error) {
        console.error('Error in network state listener:', error);
      }
    });
  }

  // Add network state listener
  addNetworkListener(listener: (isOnline: boolean) => void): () => void {
    this.listeners.add(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Check if device is online
  isDeviceOnline(): boolean {
    return this.isOnline;
  }

  // Get current network state (simplified)
  async getNetworkState(): Promise<NetworkState> {
    const isConnected = this.isOnline;
    return {
      isConnected,
      isInternetReachable: isConnected,
      type: isConnected ? 'wifi' : 'none',
      isWifi: isConnected,
      isCellular: false,
    };
  }

  // Add action to offline queue
  async addToOfflineQueue(action: string, data: any): Promise<string> {
    const queueItem: OfflineQueueItem = {
      id: this.generateId(),
      action,
      data,
      timestamp: Date.now(),
      retryCount: 0,
      maxRetries: this.maxRetries,
    };

    this.offlineQueue.push(queueItem);
    await this.saveOfflineQueue();
    
    console.log(`📝 Added to offline queue: ${action}`);
    return queueItem.id;
  }

  // Process offline queue when back online
  private async syncOfflineQueue(): Promise<void> {
    if (this.syncInProgress || this.offlineQueue.length === 0) {
      return;
    }

    this.syncInProgress = true;
    console.log(`🔄 Syncing ${this.offlineQueue.length} offline actions...`);

    const queueToProcess = [...this.offlineQueue];
    const successfulItems: string[] = [];
    const failedItems: OfflineQueueItem[] = [];

    for (const item of queueToProcess) {
      try {
        await this.processQueueItem(item);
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
    this.offlineQueue = failedItems;
    await this.saveOfflineQueue();

    console.log(`✅ Synced ${successfulItems.length} items, ${failedItems.length} failed`);
    this.syncInProgress = false;
  }

  // Process individual queue item
  private async processQueueItem(item: OfflineQueueItem): Promise<void> {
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
  }

  // Get offline queue status
  getOfflineQueueStatus(): {
    totalItems: number;
    pendingItems: number;
    lastSync: number | null;
  } {
    return {
      totalItems: this.offlineQueue.length,
      pendingItems: this.offlineQueue.filter(item => item.retryCount < item.maxRetries).length,
      lastSync: this.offlineQueue.length > 0 ? Math.max(...this.offlineQueue.map(item => item.timestamp)) : null,
    };
  }

  // Clear offline queue
  async clearOfflineQueue(): Promise<void> {
    this.offlineQueue = [];
    await this.saveOfflineQueue();
    console.log('🗑️ Offline queue cleared');
  }

  // Save queue to database
  private async saveOfflineQueue(): Promise<void> {
    try {
      // Save to app settings in database
      await databaseService.saveAppSettings(1, {
        offlineQueue: this.offlineQueue,
        lastUpdated: Date.now()
      });
    } catch (error) {
      console.error('❌ Failed to save offline queue:', error);
    }
  }

  // Load queue from database
  private async loadOfflineQueue(): Promise<void> {
    try {
      const settings = await databaseService.getAppSettings(1);
      if (settings && settings.offlineQueue) {
        this.offlineQueue = settings.offlineQueue;
        console.log(`📱 Loaded ${this.offlineQueue.length} offline queue items`);
      }
    } catch (error) {
      console.error('❌ Failed to load offline queue:', error);
      this.offlineQueue = [];
    }
  }

  // Generate unique ID for queue items
  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Check if data is available offline
  async isDataAvailableOffline(key: string): Promise<boolean> {
    try {
      const settings = await databaseService.getAppSettings(1);
      return settings && settings[key] !== undefined;
    } catch {
      return false;
    }
  }

  // Get offline data from database
  async getOfflineData<T>(key: string): Promise<T | null> {
    try {
      const settings = await databaseService.getAppSettings(1);
      return settings && settings[key] ? settings[key] : null;
    } catch (error) {
      console.error(`❌ Failed to get offline data for ${key}:`, error);
      return null;
    }
  }

  // Save data for offline access to database
  async saveOfflineData<T>(key: string, data: T): Promise<void> {
    try {
      const settings = await databaseService.getAppSettings(1) || {};
      settings[key] = data;
      settings.lastUpdated = Date.now();
      await databaseService.saveAppSettings(1, settings);
    } catch (error) {
      console.error(`❌ Failed to save offline data for ${key}:`, error);
    }
  }

  // Create offline-aware API call wrapper
  async withOfflineSupport<T>(
    apiCall: () => Promise<T>,
    offlineDataKey?: string,
    queueAction?: { action: string; data: any }
  ): Promise<T> {
    if (this.isOnline) {
      try {
        const result = await apiCall();
        
        // Save result for offline access if key provided
        if (offlineDataKey) {
          await this.saveOfflineData(offlineDataKey, result);
        }
        
        return result;
      } catch (error) {
        // If API call fails and we have offline data, return it
        if (offlineDataKey) {
          const offlineData = await this.getOfflineData<T>(offlineDataKey);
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
        const offlineData = await this.getOfflineData<T>(offlineDataKey);
        if (offlineData) {
          console.log(`📱 Using offline data for ${offlineDataKey}`);
          return offlineData;
        }
      }

      // Add to offline queue if action provided
      if (queueAction) {
        await this.addToOfflineQueue(queueAction.action, queueAction.data);
      }

      // Create offline error
      const offlineError = createError(
        'Device is offline. Please check your internet connection.',
        'OfflineManager',
        ErrorSeverity.MEDIUM
      );
      offlineError.type = ErrorType.NETWORK;
      offlineError.retryable = true;
      
      throw offlineError;
    }
  }

  // Manual network connectivity check
  async checkConnectivity(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch('https://httpbin.org/status/200', {
        method: 'HEAD',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      const isConnected = response.ok;
      this.updateNetworkState(isConnected);
      return isConnected;
    } catch (error) {
      this.updateNetworkState(false);
      return false;
    }
  }
}

export const offlineManager = OfflineManager.getInstance();

// Convenience functions
export const isOnline = () => offlineManager.isDeviceOnline();
export const getNetworkState = () => offlineManager.getNetworkState();
export const addNetworkListener = (listener: (isOnline: boolean) => void) => 
  offlineManager.addNetworkListener(listener);
export const withOfflineSupport = <T>(
  apiCall: () => Promise<T>,
  offlineDataKey?: string,
  queueAction?: { action: string; data: any }
) => offlineManager.withOfflineSupport(apiCall, offlineDataKey, queueAction);
export const checkConnectivity = () => offlineManager.checkConnectivity(); 