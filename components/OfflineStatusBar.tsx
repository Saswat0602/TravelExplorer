import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNetworkState } from '../hooks/useOfflineManager';
import { useTheme } from '../hooks/useThemeColor';

interface OfflineStatusBarProps {
  onRetry?: () => void;
  showRetryButton?: boolean;
  compact?: boolean;
}

export function OfflineStatusBar({ 
  onRetry, 
  showRetryButton = true, 
  compact = false 
}: OfflineStatusBarProps) {
  const theme = useTheme();
  const { isOnline, checkConnectivity } = useNetworkState();

  const handleRetry = async () => {
    if (onRetry) {
      onRetry();
    } else {
      await checkConnectivity();
    }
  };

  if (isOnline) return null;

  return (
    <View style={[styles.container, { backgroundColor: theme.error }]}>
      <View style={styles.content}>
        <View style={styles.leftSection}>
          <Ionicons 
            name="cloud-offline" 
            size={compact ? 14 : 16} 
            color={theme.buttonText} 
          />
          <Text style={[
            styles.text, 
            { 
              color: theme.buttonText,
              fontSize: compact ? 12 : 14 
            }
          ]}>
            {compact ? 'Offline' : 'You\'re offline'}
          </Text>
        </View>
        
        {showRetryButton && (
          <TouchableOpacity
            style={[
              styles.retryButton, 
              { 
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                paddingHorizontal: compact ? 8 : 12,
                paddingVertical: compact ? 4 : 6,
              }
            ]}
            onPress={handleRetry}
            activeOpacity={0.7}
          >
            <Ionicons 
              name="refresh" 
              size={compact ? 12 : 14} 
              color={theme.buttonText} 
            />
            <Text style={[
              styles.retryText, 
              { 
                color: theme.buttonText,
                fontSize: compact ? 10 : 12,
                marginLeft: compact ? 2 : 4,
              }
            ]}>
              Retry
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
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
    fontWeight: '600',
    marginLeft: 6,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
  },
  retryText: {
    fontWeight: '500',
  },
}); 