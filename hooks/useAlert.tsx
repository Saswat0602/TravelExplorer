import { createContext, useCallback, useContext, useState } from 'react';
import { AlertConfig, AlertContextType, ToastConfig, UseAlertReturn } from '../types/alert.types';
import { AppError, ErrorSeverity, ErrorType } from '../utils/errorHandler';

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