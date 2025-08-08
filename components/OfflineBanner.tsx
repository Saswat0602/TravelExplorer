import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNetworkState } from '../hooks/useOfflineManager';
import { useTheme } from '../hooks/useThemeColor';

interface OfflineBannerProps {
  onRetry?: () => void;
  showRetryButton?: boolean;
}

export function OfflineBanner({ onRetry, showRetryButton = true }: OfflineBannerProps) {
  const theme = useTheme();
  const { isOnline, checkConnectivity } = useNetworkState();
  const slideAnim = useRef(new Animated.Value(-50)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isOnline) {
      // Slide down and fade in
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
    } else {
      // Slide up and fade out
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -50,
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
  }, [isOnline, slideAnim, opacityAnim]);

  const handleRetry = async () => {
    if (onRetry) {
      onRetry();
    } else {
      await checkConnectivity();
    }
  };

  if (isOnline) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: theme.error,
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <View style={styles.content}>
        <View style={styles.leftSection}>
          <Ionicons name="cloud-offline" size={20} color={theme.buttonText} />
          <Text style={[styles.text, { color: theme.buttonText }]}>
            You're offline
          </Text>
        </View>
        
        {showRetryButton && (
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}
            onPress={handleRetry}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh" size={16} color={theme.buttonText} />
            <Text style={[styles.retryText, { color: theme.buttonText }]}>
              Retry
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingTop: 50, // Account for status bar
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  retryText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
}); 