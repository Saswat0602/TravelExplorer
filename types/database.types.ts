// Database-related types for the Travel Explorer app

export interface DatabaseItem {
  id: string;
  data?: string;
  [key: string]: any;
}

export interface SQLiteDatabaseService {
  getLastSyncTimestamp(table: string): Promise<number>;
  updateLastSyncTimestamp(table: string, timestamp: number): Promise<void>;
  // Add other database methods as needed
  [key: string]: any;
}

export interface SyncTimestamp {
  table: string;
  timestamp: number;
  updated_at: string;
}

// App settings interface
export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
  locationEnabled: boolean;
  language: string;
  currency: string;
  units: 'metric' | 'imperial';
} 