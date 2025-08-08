import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNetworkState } from '../hooks/useOfflineManager';
import { useThemeColor } from '../hooks/useThemeColor';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

interface CustomHeaderProps {
  title: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightComponent?: React.ReactNode;
  showShadow?: boolean;
}

export function CustomHeader({
  title,
  showBackButton = false,
  onBackPress,
  rightComponent,
  showShadow = false,
}: CustomHeaderProps) {
  const theme = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const cardColor = useThemeColor({}, 'card');
  const { isOnline } = useNetworkState();

  return (
    <View style={[styles.container, { backgroundColor: cardColor }]}>
      <ThemedView
        style={[
          styles.header,
          { backgroundColor: cardColor },
        ]}
      >
        <View style={styles.leftSection}>
          {showBackButton && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={onBackPress}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={24} color={textColor} />
            </TouchableOpacity>
          )}
          <View style={styles.titleContainer}>
            <ThemedText type="defaultSemiBold" style={styles.title}>
              {title}
            </ThemedText>
            {!isOnline && (
              <View style={styles.offlineIndicator}>
                <Ionicons name="cloud-offline" size={16} color={textColor} />
                <ThemedText type="default" style={styles.offlineText}>
                  Offline
                </ThemedText>
              </View>
            )}
          </View>
        </View>

        <View style={styles.rightSection}>
          {rightComponent}
        </View>
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 10,
    height: 80,
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingTop:25
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightSection: {
    flex: 1,
    alignItems: 'flex-end',
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  offlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  offlineText: {
    fontSize: 12,
    marginLeft: 4,
    opacity: 0.8,
  },
});
