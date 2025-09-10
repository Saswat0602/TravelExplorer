import * as SQLite from 'expo-sqlite';

interface DatabaseConnection {
  db: SQLite.SQLiteDatabase;
  isConnected: boolean;
  lastUsed: number;
  errorCount: number;
}

class DatabaseManager {
  private connection: DatabaseConnection | null = null;
  private readonly maxRetries = 3;
  private readonly retryDelay = 1000; // 1 second
  private readonly connectionTimeout = 30000; // 30 seconds
  private readonly maxErrorCount = 5;

  async initialize(dbname: string): Promise<void> {
    try {
      console.log('🔧 Initializing database connection...');
      
      // Close any existing connection first
      if (this.connection) {
        try {
          await this.connection.db.closeAsync();
        } catch (closeError) {
          console.log('⚠️ Error closing existing connection:', closeError);
        }
        this.connection = null;
      }
      
      // Create new database connection
      const db = await SQLite.openDatabaseAsync(dbname);
      
      // Test the connection with a simple query
      await this.testConnection(db);
      
      this.connection = {
        db,
        isConnected: true,
        lastUsed: Date.now(),
        errorCount: 0
      };

      console.log('✅ Database connection established successfully');
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      this.connection = null;
      throw new Error(`Failed to initialize database: ${error}`);
    }
  }

  private async testConnection(db: SQLite.SQLiteDatabase): Promise<void> {
    try {
      // Simple test query
      const result = await db.getAllAsync("SELECT 1 as test");
      if (!result || result.length === 0) {
        throw new Error('Database test query returned no results');
      }
    } catch (error) {
      console.error('❌ Database connection test failed:', error);
      throw new Error(`Database connection test failed: ${error}`);
    }
  }

  async getConnection(): Promise<SQLite.SQLiteDatabase> {
    if (!this.connection) {
      throw new Error('Database not initialized. Call initialize() first.');
    }

    // Check if connection is stale (not used for a long time)
    const timeSinceLastUsed = Date.now() - this.connection.lastUsed;
    if (timeSinceLastUsed > this.connectionTimeout) {
      console.log('🔄 Reconnecting to database due to timeout...');
      try {
        await this.reconnect();
      } catch (error) {
        console.error('❌ Failed to reconnect, attempting to reinitialize...');
        await this.initialize('travelexplorer.db');
      }
    }

    // Double-check connection after potential reconnection
    if (!this.connection || !this.connection.db) {
      throw new Error('Database connection is invalid after reconnection attempt.');
    }

    // Update last used timestamp
    this.connection.lastUsed = Date.now();
    
    return this.connection.db;
  }

  private async reconnect(): Promise<void> {
    try {
      if (this.connection && this.connection.db) {
        try {
          // Close existing connection safely
          await this.connection.db.closeAsync();
        } catch (closeError) {
          console.warn('⚠️ Error closing existing connection during reconnect:', closeError);
        }
      }
      
      // Reset connection state
      this.connection = null;
      
      // Reinitialize connection
      await this.initialize('travelexplorer.db');
    } catch (error) {
      console.error('❌ Database reconnection failed:', error);
      throw error;
    }
  }

  async executeWithRetry<T>(
    operation: (db: SQLite.SQLiteDatabase) => Promise<T>,
    retryCount = 0
  ): Promise<T> {
    try {
      const db = await this.getConnection();
      const result = await operation(db);
      
      // Reset error count on successful operation
      if (this.connection) {
        this.connection.errorCount = 0;
      }
      
      return result;
    } catch (error) {
      console.error(`❌ Database operation failed (attempt ${retryCount + 1}):`, error);
      
      // Increment error count
      if (this.connection) {
        this.connection.errorCount++;
      }

      // Check if we should stop retrying
      if (retryCount >= this.maxRetries || 
          (this.connection && this.connection.errorCount >= this.maxErrorCount)) {
        throw new Error(`Database operation failed after ${retryCount + 1} attempts: ${error}`);
      }

      // Wait before retrying
      await this.delay(this.retryDelay * Math.pow(2, retryCount));
      
      // Try to reconnect if connection seems broken
      if (this.connection && this.connection.errorCount > 2) {
        try {
          await this.reconnect();
        } catch (reconnectError) {
          console.error('❌ Reconnection failed during retry:', reconnectError);
        }
      }

      // Retry the operation
      return this.executeWithRetry(operation, retryCount + 1);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async close(): Promise<void> {
    try {
      if (this.connection && this.connection.isConnected && this.connection.db) {
        await this.connection.db.closeAsync();
        this.connection.isConnected = false;
        console.log('✅ Database connection closed');
      }
    } catch (error) {
      console.error('❌ Error closing database connection:', error);
    } finally {
      // Always reset connection state
      this.connection = null;
    }
  }

  isConnected(): boolean {
    return this.connection?.isConnected ?? false;
  }

  getConnectionStats(): { isConnected: boolean; errorCount: number; lastUsed: number } | null {
    if (!this.connection) return null;
    
    return {
      isConnected: this.connection.isConnected,
      errorCount: this.connection.errorCount,
      lastUsed: this.connection.lastUsed
    };
  }

  async getLastSyncTimestamp(syncType: string): Promise<number> {
    return this.executeWithRetry(async () => {
      const db = await this.getConnection();
      const result = await db.getFirstAsync(
        'SELECT last_sync FROM sync_timestamps WHERE sync_type = ?',
        syncType
      ) as any;
      return result?.last_sync || 0;
    });
  }

  async updateLastSyncTimestamp(syncType: string, timestamp: number): Promise<void> {
    return this.executeWithRetry(async () => {
      const db = await this.getConnection();
      await db.runAsync(
        'INSERT OR REPLACE INTO sync_timestamps (sync_type, last_sync) VALUES (?, ?)',
        syncType, timestamp
      );
    });
  }
}

// Create singleton instance
export const databaseManager = new DatabaseManager();

// Legacy functions for backward compatibility
export const setDatabaseConfig = async (dbname: string) => {
  await databaseManager.initialize(dbname);
};

export const getDB = (): SQLite.SQLiteDatabase => {
  if (!databaseManager.isConnected()) {
    throw new Error("Database not initialized. Call setDatabaseConfig first.");
  }
  // This is a legacy function, new code should use databaseManager.getConnection()
  throw new Error("Use databaseManager.getConnection() instead of getDB()");
};
