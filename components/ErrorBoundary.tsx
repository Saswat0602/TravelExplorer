import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { createError, ErrorSeverity } from '../utils/errorHandler';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  showErrorDetails?: boolean;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundaryClass extends Component<Props & { theme: any }, State> {
  constructor(props: Props & { theme: any }) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log the error
    const appError = createError(error, 'ErrorBoundary', ErrorSeverity.HIGH);
    console.error('ErrorBoundary caught an error:', appError);

    this.setState({
      error,
      errorInfo,
    });

    // Call custom error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Report to error tracking service (if available)
    this.reportError(error, errorInfo);
  }

  private reportError(error: Error, errorInfo: ErrorInfo) {
    // This would integrate with error tracking services like Sentry, Crashlytics, etc.
    // For now, just log to console
    console.error('Error reported:', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
    });
  }

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  private handleReportError = () => {
    if (this.state.error) {
      Alert.alert(
        'Report Error',
        'Would you like to report this error to help improve the app?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Report', onPress: () => this.reportError(this.state.error!, this.state.errorInfo!) },
        ]
      );
    }
  };

  render() {
    const { theme } = this.props;

    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.errorContainer}>
              <Text style={[styles.errorIcon, { color: theme.error }]}>⚠️</Text>
              <Text style={[styles.errorTitle, { color: theme.text }]}>
                Oops! Something went wrong
              </Text>
              <Text style={[styles.errorMessage, { color: theme.textSecondary }]}>
                We&apos;re sorry, but something unexpected happened. Please try again.
              </Text>

              {this.props.showErrorDetails && this.state.error && (
                <View style={[styles.detailsContainer, { backgroundColor: theme.card }]}>
                  <Text style={[styles.detailsTitle, { color: theme.text }]}>
                    Error Details:
                  </Text>
                  <Text style={[styles.detailsText, { color: theme.textSecondary }]}>
                    {this.state.error.message}
                  </Text>
                  {this.state.errorInfo && (
                    <Text style={[styles.detailsText, { color: theme.textSecondary }]}>
                      {this.state.errorInfo.componentStack}
                    </Text>
                  )}
                </View>
              )}

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.button, { backgroundColor: theme.primary }]}
                  onPress={this.handleRetry}
                >
                  <Text style={[styles.buttonText, { color: theme.buttonText }]}>
                    Try Again
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.secondaryButton, { borderColor: theme.border }]}
                  onPress={this.handleReportError}
                >
                  <Text style={[styles.buttonText, { color: theme.text }]}>
                    Report Error
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      );
    }

    return this.props.children;
  }
}

// Wrapper component to provide theme
export function ErrorBoundary(props: Props) {
  const theme = useTheme();
  return <ErrorBoundaryClass {...props} theme={theme} />;
}

// Hook for functional components to handle errors
export function useErrorBoundary() {
  const [error, setError] = React.useState<Error | null>(null);

  const handleError = React.useCallback((error: Error) => {
    const appError = createError(error, 'useErrorBoundary', ErrorSeverity.MEDIUM);
    setError(error);
    console.error('useErrorBoundary caught an error:', appError);
  }, []);

  const clearError = React.useCallback(() => {
    setError(null);
  }, []);

  return {
    error,
    handleError,
    clearError,
  };
}

// Error boundary for specific sections
export function SectionErrorBoundary({ 
  children, 
  sectionName,
  fallback 
}: { 
  children: ReactNode; 
  sectionName: string;
  fallback?: ReactNode;
}) {
  return (
    <ErrorBoundary
      fallback={fallback}
      onError={(error, errorInfo) => {
        const appError = createError(error, `Section: ${sectionName}`, ErrorSeverity.MEDIUM);
        console.error(`Error in section ${sectionName}:`, appError);
      }}
    >
      {children}
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorContainer: {
    alignItems: 'center',
    maxWidth: 400,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  detailsContainer: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    width: '100%',
  },
  detailsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  detailsText: {
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 