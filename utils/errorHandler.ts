// Standardized error handling system

export enum ErrorType {
  NETWORK = 'NETWORK',
  API = 'API',
  VALIDATION = 'VALIDATION',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  RATE_LIMIT = 'RATE_LIMIT',
  NOT_FOUND = 'NOT_FOUND',
  SERVER = 'SERVER',
  TIMEOUT = 'TIMEOUT',
  UNKNOWN = 'UNKNOWN'
}

export enum ErrorSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface AppError {
  type: ErrorType;
  severity: ErrorSeverity;
  message: string;
  code?: string;
  details?: any;
  timestamp: number;
  context?: string;
  retryable: boolean;
  userMessage?: string;
}

export class ErrorHandler {
  private static instance: ErrorHandler;
  private errorLog: AppError[] = [];
  private maxLogSize = 100;

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  // Create standardized error from various error sources
  createError(
    error: any,
    context?: string,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM
  ): AppError {
    const timestamp = Date.now();
    let appError: AppError;

    if (error instanceof Error) {
      appError = this.parseError(error, context, severity);
    } else if (typeof error === 'string') {
      appError = {
        type: ErrorType.UNKNOWN,
        severity,
        message: error,
        timestamp,
        context,
        retryable: false,
        userMessage: 'An unexpected error occurred'
      };
    } else {
      appError = {
        type: ErrorType.UNKNOWN,
        severity,
        message: 'Unknown error occurred',
        details: error,
        timestamp,
        context,
        retryable: false,
        userMessage: 'An unexpected error occurred'
      };
    }

    this.logError(appError);
    return appError;
  }

  // Parse different types of errors
  private parseError(
    error: Error,
    context?: string,
    severity: ErrorSeverity = ErrorSeverity.MEDIUM
  ): AppError {
    const timestamp = Date.now();
    let type = ErrorType.UNKNOWN;
    let retryable = false;
    let userMessage = 'An unexpected error occurred';
    let code: string | undefined;

    // Check if it's an Axios error
    if ('isAxiosError' in error && (error as any).isAxiosError) {
      const axiosError = error as any;
      const status = axiosError.response?.status;
      const statusText = axiosError.response?.statusText;

      switch (status) {
        case 400:
          type = ErrorType.VALIDATION;
          userMessage = 'Invalid request. Please check your input.';
          break;
        case 401:
          type = ErrorType.AUTHENTICATION;
          userMessage = 'Authentication failed. Please log in again.';
          break;
        case 403:
          type = ErrorType.AUTHORIZATION;
          userMessage = 'You don\'t have permission to perform this action.';
          break;
        case 404:
          type = ErrorType.NOT_FOUND;
          userMessage = 'The requested resource was not found.';
          break;
        case 429:
          type = ErrorType.RATE_LIMIT;
          userMessage = 'Too many requests. Please try again later.';
          retryable = true;
          break;
        case 500:
        case 502:
        case 503:
        case 504:
          type = ErrorType.SERVER;
          userMessage = 'Server error. Please try again later.';
          retryable = true;
          break;
        default:
          type = ErrorType.API;
          userMessage = 'API request failed. Please try again.';
          retryable = true;
      }

      code = status?.toString();
    } else if (error.name === 'NetworkError' || error.message.includes('network')) {
      type = ErrorType.NETWORK;
      userMessage = 'Network connection failed. Please check your internet connection.';
      retryable = true;
    } else if (error.name === 'TimeoutError' || error.message.includes('timeout')) {
      type = ErrorType.TIMEOUT;
      userMessage = 'Request timed out. Please try again.';
      retryable = true;
    }

    return {
      type,
      severity,
      message: error.message,
      code,
      details: error,
      timestamp,
      context,
      retryable,
      userMessage
    };
  }

  // Log error for monitoring
  private logError(error: AppError): void {
    this.errorLog.push(error);
    
    // Keep log size manageable
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog = this.errorLog.slice(-this.maxLogSize);
    }

    // Log to console with appropriate level
    const logMessage = `[${error.type}] ${error.message}${error.context ? ` (${error.context})` : ''}`;
    
    switch (error.severity) {
      case ErrorSeverity.LOW:
        console.log(logMessage);
        break;
      case ErrorSeverity.MEDIUM:
        console.warn(logMessage);
        break;
      case ErrorSeverity.HIGH:
      case ErrorSeverity.CRITICAL:
        console.error(logMessage);
        break;
    }
  }

  // Get error statistics
  getErrorStats(): {
    total: number;
    byType: Record<ErrorType, number>;
    bySeverity: Record<ErrorSeverity, number>;
    recentErrors: AppError[];
  } {
    const byType: Record<ErrorType, number> = {} as any;
    const bySeverity: Record<ErrorSeverity, number> = {} as any;

    // Initialize counters
    Object.values(ErrorType).forEach(type => byType[type] = 0);
    Object.values(ErrorSeverity).forEach(severity => bySeverity[severity] = 0);

    // Count errors
    this.errorLog.forEach(error => {
      byType[error.type]++;
      bySeverity[error.severity]++;
    });

    return {
      total: this.errorLog.length,
      byType,
      bySeverity,
      recentErrors: this.errorLog.slice(-10) // Last 10 errors
    };
  }

  // Clear error log
  clearLog(): void {
    this.errorLog = [];
  }

  // Get errors by type
  getErrorsByType(type: ErrorType): AppError[] {
    return this.errorLog.filter(error => error.type === type);
  }

  // Get errors by severity
  getErrorsBySeverity(severity: ErrorSeverity): AppError[] {
    return this.errorLog.filter(error => error.severity === severity);
  }

  // Check if error is retryable
  isRetryableError(error: AppError): boolean {
    return error.retryable;
  }

  // Get user-friendly error message
  getUserMessage(error: AppError): string {
    return error.userMessage || 'An unexpected error occurred';
  }
}

// Convenience functions
export const errorHandler = ErrorHandler.getInstance();

export const createError = (error: any, context?: string, severity?: ErrorSeverity) =>
  errorHandler.createError(error, context, severity);

export const getErrorStats = () => errorHandler.getErrorStats();

export const isRetryableError = (error: AppError) => errorHandler.isRetryableError(error);

export const getUserMessage = (error: AppError) => errorHandler.getUserMessage(error);

// Error boundary hook
export const useErrorHandler = () => {
  return {
    createError,
    getErrorStats,
    isRetryableError,
    getUserMessage,
    clearLog: () => errorHandler.clearLog()
  };
}; 