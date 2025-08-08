// Comprehensive analytics and performance monitoring system

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  timestamp?: number;
  userId?: string;
  sessionId?: string;
}

export interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  metadata?: Record<string, any>;
  timestamp: number;
}

export interface CrashReport {
  error: Error;
  stackTrace?: string;
  userId?: string;
  deviceInfo?: DeviceInfo;
  appVersion?: string;
  timestamp: number;
  context?: Record<string, any>;
}

export interface DeviceInfo {
  platform: string;
  version: string;
  model?: string;
  screenSize?: string;
  memory?: number;
}

export interface ApiCallMetric {
  endpoint: string;
  method: string;
  duration: number;
  statusCode?: number;
  success: boolean;
  timestamp: number;
  requestSize?: number;
  responseSize?: number;
}

export interface UserSession {
  sessionId: string;
  userId?: string;
  startTime: number;
  endTime?: number;
  events: AnalyticsEvent[];
  performanceMetrics: PerformanceMetric[];
  apiCalls: ApiCallMetric[];
}

class AnalyticsManager {
  private static instance: AnalyticsManager;
  private currentSession: UserSession;
  private isInitialized = false;
  private eventQueue: AnalyticsEvent[] = [];
  private performanceMetrics: PerformanceMetric[] = [];
  private apiCallMetrics: ApiCallMetric[] = [];
  private crashReports: CrashReport[] = [];

  private constructor() {
    this.currentSession = this.createNewSession();
  }

  static getInstance(): AnalyticsManager {
    if (!AnalyticsManager.instance) {
      AnalyticsManager.instance = new AnalyticsManager();
    }
    return AnalyticsManager.instance;
  }

  // Initialize analytics
  initialize(config: {
    userId?: string;
    enableCrashReporting?: boolean;
    enablePerformanceMonitoring?: boolean;
    enableApiMonitoring?: boolean;
  } = {}): void {
    if (this.isInitialized) return;

    this.currentSession.userId = config.userId;
    
    if (config.enableCrashReporting) {
      this.setupCrashReporting();
    }
    
    if (config.enablePerformanceMonitoring) {
      this.setupPerformanceMonitoring();
    }
    
    if (config.enableApiMonitoring) {
      this.setupApiMonitoring();
    }

    this.isInitialized = true;
    this.trackEvent('app_initialized', { config });
  }

  // Track custom events
  trackEvent(name: string, properties?: Record<string, any>): void {
    const event: AnalyticsEvent = {
      name,
      properties,
      timestamp: Date.now(),
      userId: this.currentSession.userId,
      sessionId: this.currentSession.sessionId,
    };

    this.currentSession.events.push(event);
    this.eventQueue.push(event);
    
    // In a real app, you would send this to your analytics service
    console.log('📊 Analytics Event:', event);
    
    this.flushEventQueue();
  }

  // Track screen views
  trackScreenView(screenName: string, properties?: Record<string, any>): void {
    this.trackEvent('screen_view', {
      screen_name: screenName,
      ...properties,
    });
  }

  // Track user actions
  trackUserAction(action: string, target?: string, properties?: Record<string, any>): void {
    this.trackEvent('user_action', {
      action,
      target,
      ...properties,
    });
  }

  // Track API calls
  trackApiCall(metric: Omit<ApiCallMetric, 'timestamp'>): void {
    const apiCall: ApiCallMetric = {
      ...metric,
      timestamp: Date.now(),
    };

    this.currentSession.apiCalls.push(apiCall);
    this.apiCallMetrics.push(apiCall);

    // Track performance
    this.trackPerformanceMetric('api_response_time', apiCall.duration, 'ms', {
      endpoint: apiCall.endpoint,
      method: apiCall.method,
      statusCode: apiCall.statusCode,
      success: apiCall.success,
    });

    console.log('🌐 API Call:', apiCall);
  }

  // Track performance metrics
  trackPerformanceMetric(
    name: string,
    value: number,
    unit: string,
    metadata?: Record<string, any>
  ): void {
    const metric: PerformanceMetric = {
      name,
      value,
      unit,
      metadata,
      timestamp: Date.now(),
    };

    this.currentSession.performanceMetrics.push(metric);
    this.performanceMetrics.push(metric);

    console.log('⚡ Performance:', metric);
  }

  // Track crashes
  trackCrash(error: Error, context?: Record<string, any>): void {
    const crashReport: CrashReport = {
      error,
      stackTrace: error.stack,
      userId: this.currentSession.userId,
      deviceInfo: this.getDeviceInfo(),
      appVersion: this.getAppVersion(),
      timestamp: Date.now(),
      context,
    };

    this.crashReports.push(crashReport);

    // Track crash event
    this.trackEvent('app_crash', {
      error_name: error.name,
      error_message: error.message,
      stack_trace: error.stack,
      context,
    });

    console.error('💥 Crash Report:', crashReport);
  }

  // Track user engagement
  trackEngagement(action: string, duration?: number, properties?: Record<string, any>): void {
    this.trackEvent('user_engagement', {
      action,
      duration,
      ...properties,
    });
  }

  // Track feature usage
  trackFeatureUsage(feature: string, properties?: Record<string, any>): void {
    this.trackEvent('feature_usage', {
      feature,
      ...properties,
    });
  }

  // Track errors
  trackError(error: Error, context?: Record<string, any>): void {
    this.trackEvent('app_error', {
      error_name: error.name,
      error_message: error.message,
      stack_trace: error.stack,
      context,
    });
  }

  // Get analytics data
  getAnalyticsData(): {
    events: AnalyticsEvent[];
    performanceMetrics: PerformanceMetric[];
    apiCallMetrics: ApiCallMetric[];
    crashReports: CrashReport[];
    currentSession: UserSession;
  } {
    return {
      events: [...this.eventQueue],
      performanceMetrics: [...this.performanceMetrics],
      apiCallMetrics: [...this.apiCallMetrics],
      crashReports: [...this.crashReports],
      currentSession: this.currentSession,
    };
  }

  // Get performance insights
  getPerformanceInsights(): {
    averageApiResponseTime: number;
    apiSuccessRate: number;
    totalCrashes: number;
    sessionDuration: number;
    eventsPerSession: number;
  } {
    const apiCalls = this.apiCallMetrics;
    const crashes = this.crashReports;
    const events = this.currentSession.events;

    const averageApiResponseTime = apiCalls.length > 0
      ? apiCalls.reduce((sum, call) => sum + call.duration, 0) / apiCalls.length
      : 0;

    const apiSuccessRate = apiCalls.length > 0
      ? (apiCalls.filter(call => call.success).length / apiCalls.length) * 100
      : 100;

    const sessionDuration = Date.now() - this.currentSession.startTime;

    return {
      averageApiResponseTime,
      apiSuccessRate,
      totalCrashes: crashes.length,
      sessionDuration,
      eventsPerSession: events.length,
    };
  }

  // End current session
  endSession(): void {
    this.currentSession.endTime = Date.now();
    this.trackEvent('session_end', {
      duration: this.currentSession.endTime - this.currentSession.startTime,
      events_count: this.currentSession.events.length,
    });

    // Start new session
    this.currentSession = this.createNewSession();
  }

  // Flush event queue (send to analytics service)
  private flushEventQueue(): void {
    // In a real app, you would send events to your analytics service
    // For now, we'll just clear the queue
    if (this.eventQueue.length > 0) {
      console.log(`📊 Flushing ${this.eventQueue.length} events`);
      this.eventQueue = [];
    }
  }

  // Create new session
  private createNewSession(): UserSession {
    return {
      sessionId: this.generateSessionId(),
      startTime: Date.now(),
      events: [],
      performanceMetrics: [],
      apiCalls: [],
    };
  }

  // Generate unique session ID
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get device information
  private getDeviceInfo(): DeviceInfo {
    // In a real app, you would get this from React Native's DeviceInfo
    return {
      platform: 'react-native',
      version: '1.0.0',
      model: 'Unknown',
      screenSize: 'Unknown',
      memory: 0,
    };
  }

  // Get app version
  private getAppVersion(): string {
    // In a real app, you would get this from your app config
    return '1.0.0';
  }

  // Setup crash reporting
  private setupCrashReporting(): void {
    // In a real app, you would integrate with crash reporting services
    console.log('🔧 Crash reporting initialized');
  }

  // Setup performance monitoring
  private setupPerformanceMonitoring(): void {
    // In a real app, you would integrate with performance monitoring services
    console.log('🔧 Performance monitoring initialized');
  }

  // Setup API monitoring
  private setupApiMonitoring(): void {
    // In a real app, you would integrate with API monitoring services
    console.log('🔧 API monitoring initialized');
  }
}

// Create singleton instance
export const analytics = AnalyticsManager.getInstance();

// Convenience functions
export const trackEvent = (name: string, properties?: Record<string, any>) =>
  analytics.trackEvent(name, properties);

export const trackScreenView = (screenName: string, properties?: Record<string, any>) =>
  analytics.trackScreenView(screenName, properties);

export const trackUserAction = (action: string, target?: string, properties?: Record<string, any>) =>
  analytics.trackUserAction(action, target, properties);

export const trackApiCall = (metric: Omit<ApiCallMetric, 'timestamp'>) =>
  analytics.trackApiCall(metric);

export const trackPerformanceMetric = (
  name: string,
  value: number,
  unit: string,
  metadata?: Record<string, any>
) => analytics.trackPerformanceMetric(name, value, unit, metadata);

export const trackCrash = (error: Error, context?: Record<string, any>) =>
  analytics.trackCrash(error, context);

export const trackEngagement = (action: string, duration?: number, properties?: Record<string, any>) =>
  analytics.trackEngagement(action, duration, properties);

export const trackFeatureUsage = (feature: string, properties?: Record<string, any>) =>
  analytics.trackFeatureUsage(feature, properties);

export const trackError = (error: Error, context?: Record<string, any>) =>
  analytics.trackError(error, context);

export const getAnalyticsData = () => analytics.getAnalyticsData();

export const getPerformanceInsights = () => analytics.getPerformanceInsights();

export const endSession = () => analytics.endSession(); 