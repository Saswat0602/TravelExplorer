// Main types index file for the Travel Explorer app

// Core types
export * from './city.types';
export * from './place.types';
export * from './trip.types';
export * from './user.types';
export * from './weather.types';
export * from './wishlist.types';
export * from './alert.types';
export * from './ui.types';
export * from './offline.types';

// Database types
export * from './database.types';

// Redux types
export * from './redux.types';

// Accessibility types
export * from './accessibility.types';

// Utility types
export * from './utility.types';

// AsyncStorage types - fix the export
export interface AsyncStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  clear(): Promise<void>;
  getAllKeys(): Promise<string[]>;
  multiGet(keys: string[]): Promise<[string, string | null][]>;
  multiSet(keyValuePairs: [string, string][]): Promise<void>;
  multiRemove(keys: string[]): Promise<void>;
}
