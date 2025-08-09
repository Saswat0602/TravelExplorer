// Redux persistence configuration for state management

import AsyncStorage from '@react-native-async-storage/async-storage';
import { PersistConfig } from 'redux-persist';
import { RootState } from '../types/redux.types';

// Persistence configuration for different slices
export const persistConfig: PersistConfig<RootState> = {
  key: 'root',
  storage: AsyncStorage,
  version: 1,
  timeout: 10000, // 10 seconds timeout
  whitelist: [
    'auth',
    'user',
    'cities',
    'places',
    'trips',
    'wishlist',
    'ui',
    'weather',
  ],
  blacklist: [
    // Exclude slices that shouldn't be persisted
    // 'tempData', // Example of excluded slice
  ],
  migrate: (state: any) => {
    // Handle state migrations between versions
    return Promise.resolve(state);
  },
  serialize: true,
  debug: __DEV__, // Enable debug mode in development
};

// Individual slice persistence configurations
export const authPersistConfig: PersistConfig<any> = {
  key: 'auth',
  storage: AsyncStorage,
  whitelist: ['user', 'isAuthenticated', 'token'],
  blacklist: ['loading', 'error'],
  timeout: 5000,
};

export const userPersistConfig: PersistConfig<any> = {
  key: 'user',
  storage: AsyncStorage,
  whitelist: ['profile', 'preferences', 'settings'],
  blacklist: ['loading', 'error'],
  timeout: 5000,
};

export const citiesPersistConfig: PersistConfig<any> = {
  key: 'cities',
  storage: AsyncStorage,
  whitelist: ['cities', 'favorites', 'recentSearches'],
  blacklist: ['loading', 'error', 'currentCity'],
  timeout: 5000,
};

export const placesPersistConfig: PersistConfig<any> = {
  key: 'places',
  storage: AsyncStorage,
  whitelist: ['places', 'favorites', 'recentPlaces'],
  blacklist: ['loading', 'error', 'currentPlace'],
  timeout: 5000,
};

export const tripsPersistConfig: PersistConfig<any> = {
  key: 'trips',
  storage: AsyncStorage,
  whitelist: ['trips', 'drafts', 'templates'],
  blacklist: ['loading', 'error', 'currentTrip'],
  timeout: 5000,
};

export const wishlistPersistConfig: PersistConfig<any> = {
  key: 'wishlist',
  storage: AsyncStorage,
  whitelist: ['items', 'categories'],
  blacklist: ['loading', 'error'],
  timeout: 5000,
};

export const uiPersistConfig: PersistConfig<any> = {
  key: 'ui',
  storage: AsyncStorage,
  whitelist: ['theme', 'language', 'notifications'],
  blacklist: ['loading', 'modals', 'toasts'],
  timeout: 5000,
};

export const weatherPersistConfig: PersistConfig<any> = {
  key: 'weather',
  storage: AsyncStorage,
  whitelist: ['currentWeather', 'forecast', 'lastUpdated'],
  blacklist: ['loading', 'error'],
  timeout: 5000,
};

// Storage utilities
export class StorageManager {
  private static instance: StorageManager;
  private isInitialized = false;

  private constructor() {}

  static getInstance(): StorageManager {
    if (!StorageManager.instance) {
      StorageManager.instance = new StorageManager();
    }
    return StorageManager.instance;
  }

  // Initialize storage
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Test storage access
      await AsyncStorage.setItem('test', 'test');
      await AsyncStorage.removeItem('test');
      
      this.isInitialized = true;
      console.log('✅ Storage initialized successfully');
    } catch (error) {
      console.error('❌ Storage initialization failed:', error);
      throw error;
    }
  }

  // Clear all persisted data
  async clearAllData(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const persistKeys = keys.filter(key => key.startsWith('persist:'));
      await AsyncStorage.multiRemove(persistKeys);
      console.log('🗑️ All persisted data cleared');
    } catch (error) {
      console.error('❌ Failed to clear persisted data:', error);
      throw error;
    }
  }

  // Clear specific slice data
  async clearSliceData(sliceName: string): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const sliceKeys = keys.filter(key => key.includes(sliceName));
      await AsyncStorage.multiRemove(sliceKeys);
      console.log(`🗑️ Cleared data for slice: ${sliceName}`);
    } catch (error) {
      console.error(`❌ Failed to clear data for slice ${sliceName}:`, error);
      throw error;
    }
  }

  // Get storage size
  async getStorageSize(): Promise<{
    totalKeys: number;
    totalSize: number;
    sliceSizes: Record<string, number>;
  }> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const keyValuePairs = await AsyncStorage.multiGet(keys);
      
      let totalSize = 0;
      const sliceSizes: Record<string, number> = {};

      keyValuePairs.forEach(([key, value]) => {
        const size = value ? new Blob([value]).size : 0;
        totalSize += size;

        // Group by slice
        const sliceName = key.split(':')[1] || 'other';
        sliceSizes[sliceName] = (sliceSizes[sliceName] || 0) + size;
      });

      return {
        totalKeys: keys.length,
        totalSize,
        sliceSizes,
      };
    } catch (error) {
      console.error('❌ Failed to get storage size:', error);
      throw error;
    }
  }

  // Migrate data between versions
  async migrateData(fromVersion: number, toVersion: number): Promise<void> {
    try {
      console.log(`🔄 Migrating data from version ${fromVersion} to ${toVersion}`);
      
      // Add migration logic here based on version changes
      if (fromVersion < 2 && toVersion >= 2) {
        // Example: Migrate from version 1 to 2
        await this.migrateV1ToV2();
      }
      
      // Update version
      await AsyncStorage.setItem('app_version', toVersion.toString());
      console.log('✅ Data migration completed');
    } catch (error) {
      console.error('❌ Data migration failed:', error);
      throw error;
    }
  }

  // Check if data needs migration
  async checkMigrationNeeded(): Promise<{
    needsMigration: boolean;
    currentVersion: number;
    targetVersion: number;
  }> {
    try {
      const currentVersionStr = await AsyncStorage.getItem('app_version');
      const currentVersion = currentVersionStr ? parseInt(currentVersionStr, 10) : 1;
      const targetVersion = persistConfig.version || 1;

      return {
        needsMigration: currentVersion < targetVersion,
        currentVersion,
        targetVersion,
      };
    } catch (error) {
      console.error('❌ Failed to check migration status:', error);
      return {
        needsMigration: false,
        currentVersion: 1,
        targetVersion: 1,
      };
    }
  }

  // Backup data
  async backupData(): Promise<string> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const keyValuePairs = await AsyncStorage.multiGet(keys);
      const backup = {
        timestamp: Date.now(),
        version: persistConfig.version,
        data: Object.fromEntries(keyValuePairs),
      };

      const backupString = JSON.stringify(backup);
      await AsyncStorage.setItem('backup_' + Date.now(), backupString);
      
      console.log('💾 Data backup created');
      return backupString;
    } catch (error) {
      console.error('❌ Failed to create backup:', error);
      throw error;
    }
  }

  // Restore data from backup
  async restoreData(backupString: string): Promise<void> {
    try {
      const backup = JSON.parse(backupString);
      
      // Clear current data
      await this.clearAllData();
      
      // Restore data
      const entries = Object.entries(backup.data).map(([key, value]) => [key, String(value)] as [string, string]);
      await AsyncStorage.multiSet(entries);
      
      console.log('🔄 Data restored from backup');
    } catch (error) {
      console.error('❌ Failed to restore backup:', error);
      throw error;
    }
  }

  // Example migration function
  private async migrateV1ToV2(): Promise<void> {
    // Example migration logic
    console.log('🔄 Running V1 to V2 migration...');
    
    // Add your migration logic here
    // For example, rename keys, restructure data, etc.
  }
}

// Create singleton instance
export const storageManager = StorageManager.getInstance();

// Persistence utilities
export const createPersistConfig = (key: string, whitelist?: string[], blacklist?: string[]): PersistConfig<any> => ({
  key,
  storage: AsyncStorage,
  whitelist,
  blacklist,
  timeout: 5000,
  serialize: true,
  debug: __DEV__,
});

// Export convenience functions
export const clearAllPersistedData = () => storageManager.clearAllData();
export const clearSliceData = (sliceName: string) => storageManager.clearSliceData(sliceName);
export const getStorageSize = () => storageManager.getStorageSize();
export const backupData = () => storageManager.backupData();
export const restoreData = (backupString: string) => storageManager.restoreData(backupString);
export const checkMigrationNeeded = () => storageManager.checkMigrationNeeded(); 