import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { ErrorSeverity, ErrorType } from '../utils/errorHandler';

interface AlertButton {
  text: string;
  onPress: () => void;
  style?: 'primary' | 'secondary' | 'destructive';
}

interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  severity?: ErrorSeverity;
  errorType?: ErrorType;
  buttons?: AlertButton[];
  onDismiss?: () => void;
  autoDismiss?: boolean;
  autoDismissDelay?: number;
  showIcon?: boolean;
  showCloseButton?: boolean;
}

const { width: screenWidth } = Dimensions.get('window');

export function CustomAlert({
  visible,
  title,
  message,
  type = 'info',
  severity = ErrorSeverity.MEDIUM,
  errorType,
  buttons = [],
  onDismiss,
  autoDismiss = false,
  autoDismissDelay = 5000,
  showIcon = true,
  showCloseButton = true,
}: CustomAlertProps) {
  const theme = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (visible) {
      // Animate in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto dismiss if enabled
      if (autoDismiss && onDismiss) {
        const timer = setTimeout(onDismiss, autoDismissDelay);
        return () => clearTimeout(timer);
      }
    } else {
      // Animate out
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -100,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, fadeAnim, slideAnim, scaleAnim, autoDismiss, autoDismissDelay, onDismiss]);

  const getTypeConfig = () => {
    switch (type) {
      case 'success':
        return {
          icon: '✅',
          backgroundColor: theme.success,
          borderColor: theme.success,
          textColor: theme.text,
        };
      case 'error':
        return {
          icon: '❌',
          backgroundColor: theme.error,
          borderColor: theme.error,
          textColor: theme.text,
        };
      case 'warning':
        return {
          icon: '⚠️',
          backgroundColor: theme.warning,
          borderColor: theme.warning,
          textColor: theme.text,
        };
      case 'info':
      default:
        return {
          icon: 'ℹ️',
          backgroundColor: theme.primary,
          borderColor: theme.primary,
          textColor: theme.text,
        };
    }
  };

  const getSeverityConfig = () => {
    switch (severity) {
      case ErrorSeverity.CRITICAL:
        return {
          borderWidth: 3,
          shadowOpacity: 0.3,
          scale: 1.05,
        };
      case ErrorSeverity.HIGH:
        return {
          borderWidth: 2,
          shadowOpacity: 0.2,
          scale: 1.02,
        };
      case ErrorSeverity.MEDIUM:
        return {
          borderWidth: 1,
          shadowOpacity: 0.15,
          scale: 1,
        };
      case ErrorSeverity.LOW:
        return {
          borderWidth: 1,
          shadowOpacity: 0.1,
          scale: 0.98,
        };
    }
  };

  const typeConfig = getTypeConfig();
  const severityConfig = getSeverityConfig();

  const getButtonStyle = (buttonStyle?: string) => {
    switch (buttonStyle) {
      case 'destructive':
        return {
          backgroundColor: theme.error,
          borderColor: theme.error,
          textColor: theme.buttonText,
        };
      case 'secondary':
        return {
          backgroundColor: 'transparent',
          borderColor: theme.border,
          textColor: theme.text,
        };
      case 'primary':
      default:
        return {
          backgroundColor: theme.primary,
          borderColor: theme.primary,
          textColor: theme.buttonText,
        };
    }
  };

  const defaultButtons: AlertButton[] = buttons.length > 0 ? buttons : [
    {
      text: 'OK',
      onPress: onDismiss || (() => {}),
      style: 'primary',
    },
  ];

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onDismiss}
    >
      <Pressable
        style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}
        onPress={onDismiss}
      >
        <Animated.View
          style={[
            styles.container,
            {
              backgroundColor: theme.background,
              borderColor: typeConfig.borderColor,
              borderWidth: severityConfig.borderWidth,
              transform: [
                { translateY: slideAnim },
                { scale: scaleAnim },
              ],
              opacity: fadeAnim,
              shadowOpacity: severityConfig.shadowOpacity,
            },
          ]}
        >
          <Pressable onPress={() => {}} style={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              {showIcon && (
                <Text style={styles.icon}>{typeConfig.icon}</Text>
              )}
              <View style={styles.titleContainer}>
                <Text style={[styles.title, { color: typeConfig.textColor }]}>
                  {title}
                </Text>
                {errorType && (
                  <Text style={[styles.errorType, { color: theme.textSecondary }]}>
                    {errorType}
                  </Text>
                )}
              </View>
              {showCloseButton && onDismiss && (
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={onDismiss}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Text style={[styles.closeText, { color: theme.textSecondary }]}>
                    ✕
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Message */}
            <Text style={[styles.message, { color: theme.textSecondary }]}>
              {message}
            </Text>

            {/* Buttons */}
            {defaultButtons.length > 0 && (
              <View style={styles.buttonContainer}>
                {defaultButtons.map((button, index) => {
                  const buttonConfig = getButtonStyle(button.style);
                  return (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.button,
                        {
                          backgroundColor: buttonConfig.backgroundColor,
                          borderColor: buttonConfig.borderColor,
                          borderWidth: button.style === 'secondary' ? 1 : 0,
                          marginLeft: index > 0 ? 8 : 0,
                        },
                      ]}
                      onPress={button.onPress}
                    >
                      <Text style={[styles.buttonText, { color: buttonConfig.textColor }]}>
                        {button.text}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

// Convenience components for common alert types
export function SuccessAlert(props: Omit<CustomAlertProps, 'type'>) {
  return <CustomAlert {...props} type="success" />;
}

export function ErrorAlert(props: Omit<CustomAlertProps, 'type'>) {
  return <CustomAlert {...props} type="error" />;
}

export function WarningAlert(props: Omit<CustomAlertProps, 'type'>) {
  return <CustomAlert {...props} type="warning" />;
}

export function InfoAlert(props: Omit<CustomAlertProps, 'type'>) {
  return <CustomAlert {...props} type="info" />;
}

// Toast-style alert for quick notifications
export function ToastAlert({
  visible,
  message,
  type = 'info',
  autoDismiss = true,
  autoDismissDelay = 3000,
  onDismiss,
}: {
  visible: boolean;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  autoDismiss?: boolean;
  autoDismissDelay?: number;
  onDismiss?: () => void;
}) {
  const theme = useTheme();
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      if (autoDismiss && onDismiss) {
        const timer = setTimeout(onDismiss, autoDismissDelay);
        return () => clearTimeout(timer);
      }
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -100,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, slideAnim, opacityAnim, autoDismiss, autoDismissDelay, onDismiss]);

  const getTypeConfig = () => {
    switch (type) {
      case 'success':
        return { icon: '✅', backgroundColor: theme.success };
      case 'error':
        return { icon: '❌', backgroundColor: theme.error };
      case 'warning':
        return { icon: '⚠️', backgroundColor: theme.warning };
      case 'info':
      default:
        return { icon: 'ℹ️', backgroundColor: theme.primary };
    }
  };

  const typeConfig = getTypeConfig();

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          backgroundColor: typeConfig.backgroundColor,
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <Text style={styles.toastIcon}>{typeConfig.icon}</Text>
      <Text style={[styles.toastMessage, { color: theme.text }]}>
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: screenWidth - 40,
    maxWidth: 400,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowRadius: 12,
    elevation: 8,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  icon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 2,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  errorType: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  closeButton: {
    padding: 4,
    marginLeft: 8,
  },
  closeText: {
    fontSize: 18,
    fontWeight: '600',
  },
  message: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  toast: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowRadius: 4,
    shadowOpacity: 0.2,
    elevation: 4,
    zIndex: 1000,
  },
  toastIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  toastMessage: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
}); 