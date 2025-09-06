// Background processing system for data sync and notifications

import { AppState, AppStateStatus } from 'react-native';
import { databaseManager } from '../database';
import { trackEvent } from './analytics';

export interface BackgroundTask {
  id: string;
  name: string;
  priority: 'low' | 'medium' | 'high';
  execute: () => Promise<void>;
  retryCount: number;
  maxRetries: number;
  lastExecuted?: number;
  nextExecution?: number;
  isRecurring: boolean;
  interval?: number; // in milliseconds
  context?: Record<string, any>;
}

export interface SyncTask extends BackgroundTask {
  dataType: 'cities' | 'places' | 'weather' | 'trips' | 'user';
  syncType: 'full' | 'incremental' | 'delta';
}

export interface NotificationTask extends BackgroundTask {
  type: 'push' | 'local' | 'scheduled';
  title: string;
  body: string;
  data?: Record<string, any>;
  scheduledTime?: number;
}

export interface BackgroundProcessorConfig {
  enableBackgroundSync?: boolean;
  enablePushNotifications?: boolean;
  enableLocalNotifications?: boolean;
  syncInterval?: number; // in milliseconds
  maxConcurrentTasks?: number;
  retryDelay?: number; // in milliseconds
}

class BackgroundProcessor {
  private static instance: BackgroundProcessor;
  private tasks: Map<string, BackgroundTask> = new Map();
  private isRunning = false;
  private isBackgrounded = false;
  private config: BackgroundProcessorConfig;
  private syncQueue: SyncTask[] = [];
  private notificationQueue: NotificationTask[] = [];
  private processingTasks: Set<string> = new Set();

  private constructor() {
    this.config = {
      enableBackgroundSync: true,
      enablePushNotifications: true,
      enableLocalNotifications: true,
      syncInterval: 15 * 60 * 1000, // 15 minutes
      maxConcurrentTasks: 3,
      retryDelay: 5000, // 5 seconds
    };

    this.setupAppStateListener();
  }

  static getInstance(): BackgroundProcessor {
    if (!BackgroundProcessor.instance) {
      BackgroundProcessor.instance = new BackgroundProcessor();
    }
    return BackgroundProcessor.instance;
  }

  // Initialize background processor
  initialize(config?: Partial<BackgroundProcessorConfig>): void {
    this.config = { ...this.config, ...config };
    
    if (this.config.enableBackgroundSync) {
      this.setupPeriodicSync();
    }
    
    if (this.config.enablePushNotifications) {
      this.setupPushNotifications();
    }
    
    if (this.config.enableLocalNotifications) {
      this.setupLocalNotifications();
    }

    console.log('🔄 Background processor initialized');
    trackEvent('background_processor_initialized', { config: this.config });
  }

  // Add a background task
  addTask(task: BackgroundTask): void {
    this.tasks.set(task.id, task);
    
    if (task.isRecurring && task.interval) {
      task.nextExecution = Date.now() + task.interval;
    }
    
    console.log(`📋 Added background task: ${task.name}`);
    trackEvent('background_task_added', { taskName: task.name, priority: task.priority });
  }

  // Add a sync task
  addSyncTask(syncTask: SyncTask): void {
    this.syncQueue.push(syncTask);
    this.addTask(syncTask);
    
    console.log(`🔄 Added sync task: ${syncTask.name} for ${syncTask.dataType}`);
    trackEvent('sync_task_added', { 
      dataType: syncTask.dataType, 
      syncType: syncTask.syncType 
    });
  }

  // Add a notification task
  addNotificationTask(notificationTask: NotificationTask): void {
    this.notificationQueue.push(notificationTask);
    this.addTask(notificationTask);
    
    console.log(`🔔 Added notification task: ${notificationTask.name}`);
    trackEvent('notification_task_added', { 
      type: notificationTask.type,
      scheduledTime: notificationTask.scheduledTime 
    });
  }

  // Start background processing
  start(): void {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.processTasks();
    
    console.log('🚀 Background processor started');
    trackEvent('background_processor_started');
  }

  // Stop background processing
  stop(): void {
    this.isRunning = false;
    console.log('⏹️ Background processor stopped');
    trackEvent('background_processor_stopped');
  }

  // Process all pending tasks
  private async processTasks(): Promise<void> {
    if (!this.isRunning) return;

    try {
      // Process high priority tasks first
      const highPriorityTasks = Array.from(this.tasks.values())
        .filter(task => task.priority === 'high' && this.canExecuteTask(task));
      
      const mediumPriorityTasks = Array.from(this.tasks.values())
        .filter(task => task.priority === 'medium' && this.canExecuteTask(task));
      
      const lowPriorityTasks = Array.from(this.tasks.values())
        .filter(task => task.priority === 'low' && this.canExecuteTask(task));

      // Execute tasks with concurrency limit
      const tasksToExecute = [...highPriorityTasks, ...mediumPriorityTasks, ...lowPriorityTasks];
      
      for (let i = 0; i < tasksToExecute.length; i += this.config.maxConcurrentTasks!) {
        const batch = tasksToExecute.slice(i, i + this.config.maxConcurrentTasks!);
        await Promise.allSettled(batch.map(task => this.executeTask(task)));
      }

      // Schedule next processing cycle
      setTimeout(() => this.processTasks(), 1000);
    } catch (error) {
      console.error('❌ Error processing background tasks:', error);
      trackEvent('background_processor_error', { error: error instanceof Error ? error.message : String(error) });
      
      // Retry after delay
      setTimeout(() => this.processTasks(), this.config.retryDelay);
    }
  }

  // Execute a single task
  private async executeTask(task: BackgroundTask): Promise<void> {
    if (this.processingTasks.has(task.id)) return;
    
    this.processingTasks.add(task.id);
    
    try {
      console.log(`⚡ Executing task: ${task.name}`);
      trackEvent('background_task_executing', { taskName: task.name });
      
      const startTime = Date.now();
      await task.execute();
      const duration = Date.now() - startTime;
      
      task.lastExecuted = Date.now();
      task.retryCount = 0;
      
      // Schedule next execution for recurring tasks
      if (task.isRecurring && task.interval) {
        task.nextExecution = Date.now() + task.interval;
      } else {
        this.tasks.delete(task.id);
      }
      
      console.log(`✅ Task completed: ${task.name} (${duration}ms)`);
      trackEvent('background_task_completed', { 
        taskName: task.name, 
        duration,
        retryCount: task.retryCount 
      });
    } catch (error) {
      console.error(`❌ Task failed: ${task.name}`, error);
      trackEvent('background_task_failed', { 
        taskName: task.name, 
        error: error instanceof Error ? error.message : String(error),
        retryCount: task.retryCount 
      });
      
      // Handle retry logic
      if (task.retryCount < task.maxRetries) {
        task.retryCount++;
        task.nextExecution = Date.now() + (this.config.retryDelay! * task.retryCount);
        console.log(`🔄 Scheduling retry ${task.retryCount}/${task.maxRetries} for: ${task.name}`);
      } else {
        console.log(`💀 Task failed permanently: ${task.name}`);
        this.tasks.delete(task.id);
      }
    } finally {
      this.processingTasks.delete(task.id);
    }
  }

  // Check if task can be executed
  private canExecuteTask(task: BackgroundTask): boolean {
    if (task.nextExecution && Date.now() < task.nextExecution) {
      return false;
    }
    
    if (this.processingTasks.has(task.id)) {
      return false;
    }
    
    return true;
  }

  // Setup periodic sync
  private setupPeriodicSync(): void {
    const syncTask: SyncTask = {
      id: 'periodic_sync',
      name: 'Periodic Data Sync',
      priority: 'medium',
      dataType: 'cities',
      syncType: 'incremental',
      execute: async () => {
        await this.performPeriodicSync();
      },
      retryCount: 0,
      maxRetries: 3,
      isRecurring: true,
      interval: this.config.syncInterval,
    };
    
    this.addSyncTask(syncTask);
  }

  // Perform periodic sync
  private async performPeriodicSync(): Promise<void> {
    try {
      console.log('🔄 Starting periodic sync...');
      trackEvent('periodic_sync_started');
      
      // Sync cities data
      await this.syncCitiesData();
      
      // Sync places data
      await this.syncPlacesData();
      
      // Sync weather data
      await this.syncWeatherData();
      
      // Sync user data
      await this.syncUserData();
      
      console.log('✅ Periodic sync completed');
      trackEvent('periodic_sync_completed');
    } catch (error) {
      console.error('❌ Periodic sync failed:', error);
      trackEvent('periodic_sync_failed', { error: error instanceof Error ? error.message : String(error) });
      throw error;
    }
  }

  // Sync cities data
  private async syncCitiesData(): Promise<void> {
    try {
      // Get last sync timestamp
      const lastSync = await databaseManager.getLastSyncTimestamp('cities');
      const now = Date.now();
      
      // Perform incremental sync
      // This would typically involve API calls to get updated data
      console.log('🔄 Syncing cities data...');
      
      // Update last sync timestamp
      await databaseManager.updateLastSyncTimestamp('cities', now);
      
      trackEvent('cities_sync_completed', { 
        lastSync, 
        currentSync: now,
        duration: now - lastSync 
      });
    } catch (error) {
      console.error('❌ Cities sync failed:', error);
      throw error;
    }
  }

  // Sync places data
  private async syncPlacesData(): Promise<void> {
    try {
      const lastSync = await databaseManager.getLastSyncTimestamp('places');
      const now = Date.now();
      
      console.log('🔄 Syncing places data...');
      
      await databaseManager.updateLastSyncTimestamp('places', now);
      
      trackEvent('places_sync_completed', { 
        lastSync, 
        currentSync: now,
        duration: now - lastSync 
      });
    } catch (error) {
      console.error('❌ Places sync failed:', error);
      throw error;
    }
  }

  // Sync weather data
  private async syncWeatherData(): Promise<void> {
    try {
      const lastSync = await databaseManager.getLastSyncTimestamp('weather');
      const now = Date.now();
      
      console.log('🔄 Syncing weather data...');
      
      await databaseManager.updateLastSyncTimestamp('weather', now);
      
      trackEvent('weather_sync_completed', { 
        lastSync, 
        currentSync: now,
        duration: now - lastSync 
      });
    } catch (error) {
      console.error('❌ Weather sync failed:', error);
      throw error;
    }
  }

  // Sync user data
  private async syncUserData(): Promise<void> {
    try {
      const lastSync = await databaseManager.getLastSyncTimestamp('user');
      const now = Date.now();
      
      console.log('🔄 Syncing user data...');
      
      await databaseManager.updateLastSyncTimestamp('user', now);
      
      trackEvent('user_sync_completed', { 
        lastSync, 
        currentSync: now,
        duration: now - lastSync 
      });
    } catch (error) {
      console.error('❌ User sync failed:', error);
      throw error;
    }
  }

  // Setup push notifications
  private setupPushNotifications(): void {
    console.log('🔔 Setting up push notifications...');
    // In a real app, you would integrate with push notification services
    // like Firebase Cloud Messaging, OneSignal, etc.
  }

  // Setup local notifications
  private setupLocalNotifications(): void {
    console.log('🔔 Setting up local notifications...');
    // In a real app, you would integrate with local notification libraries
    // like react-native-push-notification
  }

  // Setup app state listener
  private setupAppStateListener(): void {
    AppState.addEventListener('change', this.handleAppStateChange);
  }

  // Handle app state changes
  private handleAppStateChange = (nextAppState: AppStateStatus): void => {
    if (nextAppState === 'background' && !this.isBackgrounded) {
      this.isBackgrounded = true;
      console.log('📱 App entered background');
      trackEvent('app_entered_background');
      
      // Start background processing
      this.start();
    } else if (nextAppState === 'active' && this.isBackgrounded) {
      this.isBackgrounded = false;
      console.log('📱 App entered foreground');
      trackEvent('app_entered_foreground');
      
      // Stop background processing
      this.stop();
    }
  };

  // Get task status
  getTaskStatus(): {
    totalTasks: number;
    processingTasks: number;
    queuedTasks: number;
    completedTasks: number;
    failedTasks: number;
  } {
    const totalTasks = this.tasks.size;
    const processingTasks = this.processingTasks.size;
    const queuedTasks = totalTasks - processingTasks;
    
    // This would need to be tracked separately in a real implementation
    const completedTasks = 0;
    const failedTasks = 0;
    
    return {
      totalTasks,
      processingTasks,
      queuedTasks,
      completedTasks,
      failedTasks,
    };
  }

  // Clear all tasks
  clearAllTasks(): void {
    this.tasks.clear();
    this.syncQueue = [];
    this.notificationQueue = [];
    this.processingTasks.clear();
    
    console.log('🗑️ All background tasks cleared');
    trackEvent('background_tasks_cleared');
  }
}

// Create singleton instance
export const backgroundProcessor = BackgroundProcessor.getInstance();

// Convenience functions
export const addBackgroundTask = (task: BackgroundTask) => 
  backgroundProcessor.addTask(task);

export const addSyncTask = (syncTask: SyncTask) => 
  backgroundProcessor.addSyncTask(syncTask);

export const addNotificationTask = (notificationTask: NotificationTask) => 
  backgroundProcessor.addNotificationTask(notificationTask);

export const startBackgroundProcessing = () => 
  backgroundProcessor.start();

export const stopBackgroundProcessing = () => 
  backgroundProcessor.stop();

export const getBackgroundTaskStatus = () => 
  backgroundProcessor.getTaskStatus();

export const clearAllBackgroundTasks = () => 
  backgroundProcessor.clearAllTasks(); 