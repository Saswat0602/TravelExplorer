import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useGlobalAlert } from '../hooks/useAlert';
import { useTheme } from '../hooks/useThemeColor';
import { createError, ErrorSeverity, ErrorType } from '../utils/errorHandler';

export function AlertExamples() {
  const theme = useTheme();
  const {
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showErrorFromAppError,
    showSuccessToast,
    showErrorToast,
    showWarningToast,
    showInfoToast,
  } = useGlobalAlert();

  const handleShowSuccess = () => {
    showSuccess('Success!', 'Your action was completed successfully.');
  };

  const handleShowError = () => {
    showError('Error', 'Something went wrong. Please try again.', ErrorType.API);
  };

  const handleShowWarning = () => {
    showWarning('Warning', 'Please check your input before proceeding.');
  };

  const handleShowInfo = () => {
    showInfo('Information', 'This is an informational message.');
  };

  const handleShowAppError = () => {
    const appError = createError(
      new Error('Network request failed'),
      'AlertExamples',
      ErrorSeverity.HIGH
    );
    appError.type = ErrorType.NETWORK;
    appError.retryable = true;
    showErrorFromAppError(appError);
  };

  const handleShowCustomAlert = () => {
    showError('Custom Alert', 'This is a custom alert with multiple buttons.', ErrorType.VALIDATION);
  };

  const handleShowSuccessToast = () => {
    showSuccessToast('Success toast message!');
  };

  const handleShowErrorToast = () => {
    showErrorToast('Error toast message!');
  };

  const handleShowWarningToast = () => {
    showWarningToast('Warning toast message!');
  };

  const handleShowInfoToast = () => {
    showInfoToast('Info toast message!');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Custom Alert Examples</Text>
      
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Alert Modals</Text>
        
        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.success }]}
          onPress={handleShowSuccess}
        >
          <Text style={[styles.buttonText, { color: theme.buttonText }]}>
            Show Success Alert
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.error }]}
          onPress={handleShowError}
        >
          <Text style={[styles.buttonText, { color: theme.buttonText }]}>
            Show Error Alert
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.warning }]}
          onPress={handleShowWarning}
        >
          <Text style={[styles.buttonText, { color: theme.buttonText }]}>
            Show Warning Alert
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.primary }]}
          onPress={handleShowInfo}
        >
          <Text style={[styles.buttonText, { color: theme.buttonText }]}>
            Show Info Alert
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.error }]}
          onPress={handleShowAppError}
        >
          <Text style={[styles.buttonText, { color: theme.buttonText }]}>
            Show App Error (with Retry)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.primary }]}
          onPress={handleShowCustomAlert}
        >
          <Text style={[styles.buttonText, { color: theme.buttonText }]}>
            Show Custom Alert
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Toast Notifications</Text>
        
        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.success }]}
          onPress={handleShowSuccessToast}
        >
          <Text style={[styles.buttonText, { color: theme.buttonText }]}>
            Show Success Toast
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.error }]}
          onPress={handleShowErrorToast}
        >
          <Text style={[styles.buttonText, { color: theme.buttonText }]}>
            Show Error Toast
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.warning }]}
          onPress={handleShowWarningToast}
        >
          <Text style={[styles.buttonText, { color: theme.buttonText }]}>
            Show Warning Toast
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.primary }]}
          onPress={handleShowInfoToast}
        >
          <Text style={[styles.buttonText, { color: theme.buttonText }]}>
            Show Info Toast
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Features</Text>
        <View style={[styles.featureList, { backgroundColor: theme.card }]}>
          <Text style={[styles.featureItem, { color: theme.textSecondary }]}>
            ✅ Theme-aware colors and styling
          </Text>
          <Text style={[styles.featureItem, { color: theme.textSecondary }]}>
            ✅ Beautiful animations and transitions
          </Text>
          <Text style={[styles.featureItem, { color: theme.textSecondary }]}>
            ✅ Severity-based visual indicators
          </Text>
          <Text style={[styles.featureItem, { color: theme.textSecondary }]}>
            ✅ Auto-dismiss functionality
          </Text>
          <Text style={[styles.featureItem, { color: theme.textSecondary }]}>
            ✅ Customizable buttons and actions
          </Text>
          <Text style={[styles.featureItem, { color: theme.textSecondary }]}>
            ✅ Toast notifications for quick messages
          </Text>
          <Text style={[styles.featureItem, { color: theme.textSecondary }]}>
            ✅ Global context for app-wide usage
          </Text>
          <Text style={[styles.featureItem, { color: theme.textSecondary }]}>
            ✅ Integration with error handling system
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  featureList: {
    padding: 16,
    borderRadius: 8,
  },
  featureItem: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
}); 