import { useState, useCallback } from 'react';
import { ErrorType, ErrorSeverity, AppError } from '../utils/errorHandler';

interface AlertConfig {
  title: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  severity?: ErrorSeverity;
  errorType?: ErrorType;
  buttons?: Array<{
    text: string;
    onPress: () => void;
    style?: 'primary' | 'secondary' | 'destructive';
  }>;
  autoDismiss?: boolean;
  autoDismissDelay?: number;
  showIcon?: boolean;
  showCloseButton?: boolean;
}

interface ToastConfig {
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  autoDismiss?: boolean;
  autoDismissDelay?: number;
}

interface UseAlertReturn {
  // Alert state
  alertVisible: boolean;
  alertConfig: AlertConfig | null;
  
  // Toast state
  toastVisible: boolean;
  toastConfig: ToastConfig | null;
  
  // Alert actions
  showAlert: (config: AlertConfig) => void;
  hideAlert: () => void;
  
  // Toast actions
  showToast: (config: ToastConfig) => void;
  hideToast: () => void;
  
  // Convenience methods
  showSuccess: (title: string, message: string) => void;
  showError: (title: string, message: string, errorType?: ErrorType) => void;
  showWarning: (title: string, message: string) => void;
  showInfo: (title: string, message: string) => void;
  
  // Error handling
  showErrorFromAppError: (error: AppError) => void;
  
  // Quick toasts
  showSuccessToast: (message: string) => void;
  showErrorToast: (message: string) => void;
  showWarningToast: (message: string) => void;
  showInfoToast: (message: string) => void;
}

export function useAlert(): UseAlertReturn {
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState<AlertConfig | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastConfig, setToastConfig] = useState<ToastConfig | null>(null);

  const showAlert = useCallback((config: AlertConfig) => {
    setAlertConfig(config);
    setAlertVisible(true);
  }, []);

  const hideAlert = useCallback(() => {
    setAlertVisible(false);
    setAlertConfig(null);
  }, []);

  const showToast = useCallback((config: ToastConfig) => {
    setToastConfig(config);
    setToastVisible(true);
  }, []);

  const hideToast = useCallback(() => {
    setToastVisible(false);
    setToastConfig(null);
  }, []);

  // Convenience methods for alerts
  const showSuccess = useCallback((title: string, message: string) => {
    showAlert({
      title,
      message,
      type: 'success',
      severity: ErrorSeverity.LOW,
      autoDismiss: true,
      autoDismissDelay: 3000,
    });
  }, [showAlert]);

  const showError = useCallback((title: string, message: string, errorType?: ErrorType) => {
    showAlert({
      title,
      message,
      type: 'error',
      severity: ErrorSeverity.HIGH,
      errorType,
      autoDismiss: false,
      showCloseButton: true,
    });
  }, [showAlert]);

  const showWarning = useCallback((title: string, message: string) => {
    showAlert({
      title,
      message,
      type: 'warning',
      severity: ErrorSeverity.MEDIUM,
      autoDismiss: true,
      autoDismissDelay: 4000,
    });
  }, [showAlert]);

  const showInfo = useCallback((title: string, message: string) => {
    showAlert({
      title,
      message,
      type: 'info',
      severity: ErrorSeverity.LOW,
      autoDismiss: true,
      autoDismissDelay: 3000,
    });
  }, [showAlert]);

  // Error handling from AppError
  const showErrorFromAppError = useCallback((error: AppError) => {
    showAlert({
      title: 'Error',
      message: error.userMessage || error.message,
      type: 'error',
      severity: error.severity,
      errorType: error.type,
      autoDismiss: error.severity === ErrorSeverity.LOW,
      autoDismissDelay: error.severity === ErrorSeverity.LOW ? 3000 : undefined,
      showCloseButton: true,
      buttons: error.retryable ? [
        {
          text: 'Retry',
          onPress: () => {
            hideAlert();
            // You can add retry logic here
          },
          style: 'primary',
        },
        {
          text: 'Cancel',
          onPress: hideAlert,
          style: 'secondary',
        },
      ] : undefined,
    });
  }, [showAlert, hideAlert]);

  // Quick toast methods
  const showSuccessToast = useCallback((message: string) => {
    showToast({
      message,
      type: 'success',
      autoDismiss: true,
      autoDismissDelay: 3000,
    });
  }, [showToast]);

  const showErrorToast = useCallback((message: string) => {
    showToast({
      message,
      type: 'error',
      autoDismiss: true,
      autoDismissDelay: 4000,
    });
  }, [showToast]);

  const showWarningToast = useCallback((message: string) => {
    showToast({
      message,
      type: 'warning',
      autoDismiss: true,
      autoDismissDelay: 4000,
    });
  }, [showToast]);

  const showInfoToast = useCallback((message: string) => {
    showToast({
      message,
      type: 'info',
      autoDismiss: true,
      autoDismissDelay: 3000,
    });
  }, [showToast]);

  return {
    // Alert state
    alertVisible,
    alertConfig,
    
    // Toast state
    toastVisible,
    toastConfig,
    
    // Alert actions
    showAlert,
    hideAlert,
    
    // Toast actions
    showToast,
    hideToast,
    
    // Convenience methods
    showSuccess,
    showError,
    showWarning,
    showInfo,
    
    // Error handling
    showErrorFromAppError,
    
    // Quick toasts
    showSuccessToast,
    showErrorToast,
    showWarningToast,
    showInfoToast,
  };
}

// Global alert context for app-wide usage
import React, { createContext, useContext } from 'react';

interface AlertContextType extends UseAlertReturn {}

const AlertContext = createContext<AlertContextType | null>(null);

export function AlertProvider({ children }: { children: React.ReactNode }) {
  const alertHook = useAlert();
  
  return (
    <AlertContext.Provider value={alertHook}>
      {children}
    </AlertContext.Provider>
  );
}

export function useGlobalAlert(): UseAlertReturn {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useGlobalAlert must be used within an AlertProvider');
  }
  return context;
} 