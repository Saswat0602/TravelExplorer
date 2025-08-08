import { AppError, ErrorSeverity, ErrorType } from '../utils/errorHandler';

export interface AlertConfig {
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

export interface ToastConfig {
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  autoDismiss?: boolean;
  autoDismissDelay?: number;
}

export interface UseAlertReturn {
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

export interface AlertContextType extends UseAlertReturn {}
