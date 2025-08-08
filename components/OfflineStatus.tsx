import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNetworkState } from '../hooks/useOfflineManager';
import { useTheme } from '../hooks/useThemeColor';

export function OfflineStatus() {
  const theme = useTheme();
  const { isOnline, networkState, checkConnectivity } = useNetworkState();

  return (
    <View style={[styles.container, { backgroundColor: theme.card }]}>
      <View style={styles.row}>
        <View style={[styles.statusIndicator, { backgroundColor: isOnline ? theme.success : theme.error }]} />
        <Text style={[styles.statusText, { color: theme.text }]}>
          {isOnline ? 'Online' : 'Offline'}
        </Text>
        <TouchableOpacity
          style={[styles.refreshButton, { backgroundColor: theme.primary }]}
          onPress={checkConnectivity}
        >
          <Text style={[styles.refreshText, { color: theme.buttonText }]}>Refresh</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.details}>
        <Text style={[styles.detailText, { color: theme.textSecondary }]}>
          Network: {networkState.type}
        </Text>
        <Text style={[styles.detailText, { color: theme.textSecondary }]}>
          Status: {isOnline ? 'Connected' : 'Disconnected'}
        </Text>
      </View>
    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 8,
    margin: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  refreshButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  refreshText: {
    fontSize: 12,
    fontWeight: '500',
  },
  details: {
    marginTop: 8,
  },
  detailText: {
    fontSize: 14,
    marginBottom: 2,
  },
  syncText: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
  },
  queueContainer: {
    padding: 16,
    margin: 16,
    borderRadius: 8,
  },
  queueTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  queueActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  queueButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 1,
    alignItems: 'center',
  },
  clearButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  queueButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  queueItems: {
    marginTop: 8,
  },
  queueItem: {
    fontSize: 12,
    marginBottom: 2,
  },
}); 