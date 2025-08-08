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
      
      const db = await SQLite.openDatabaseAsync(dbname);
      
      // Test the connection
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
      throw new Error(`Failed to initialize database: ${error}`);
    }
  }

  private async testConnection(db: SQLite.SQLiteDatabase): Promise<void> {
    try {
      await db.getAllAsync("SELECT 1");
    } catch (error) {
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
      await this.reconnect();
    }

    // Update last used timestamp
    this.connection.lastUsed = Date.now();
    
    return this.connection.db;
  }

  private async reconnect(): Promise<void> {
    try {
      if (this.connection) {
        // Close existing connection
        await this.connection.db.closeAsync();
      }
      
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
      if (this.connection && this.connection.isConnected) {
        await this.connection.db.closeAsync();
        this.connection.isConnected = false;
        console.log('✅ Database connection closed');
      }
    } catch (error) {
      console.error('❌ Error closing database connection:', error);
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
