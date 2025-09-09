import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { cityCacheUtils } from '../utils/cityCacheUtils';

export default function SettingsScreen() {
  const theme = useTheme();
  const [cacheStats, setCacheStats] = useState<any>(null);

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached city data. You will need to reload city information from the internet. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await cityCacheUtils.clearAllCaches();
            setCacheStats(cityCacheUtils.getCacheStats());
            Alert.alert('Success', 'Cache cleared successfully!');
          }
        }
      ]
    );
  };

  const handleGetCacheStats = () => {
    const stats = cityCacheUtils.getCacheStats();
    setCacheStats(stats);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
      
      {/* Cache Management Section */}
      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Cache Management</Text>
        <Text style={[styles.sectionDescription, { color: theme.textSecondary }]}>
          Manage cached city data to improve app performance
        </Text>
        
        <View style={styles.cacheActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.tint }]}
            onPress={handleGetCacheStats}
          >
            <Ionicons name="analytics" size={20} color="white" />
            <Text style={styles.actionButtonText}>View Cache Stats</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#FF6B6B' }]}
            onPress={handleClearCache}
          >
            <Ionicons name="trash" size={20} color="white" />
            <Text style={styles.actionButtonText}>Clear Cache</Text>
          </TouchableOpacity>
        </View>
        
        {cacheStats && (
          <View style={[styles.cacheStats, { backgroundColor: theme.background }]}>
            <Text style={[styles.statsTitle, { color: theme.text }]}>Cache Statistics</Text>
            <Text style={[styles.statsText, { color: theme.textSecondary }]}>
              Memory Cache Size: {cacheStats.memoryCacheSize} cities
            </Text>
            <Text style={[styles.statsText, { color: theme.textSecondary }]}>
              Cached Cities: {cacheStats.memoryCacheKeys.join(', ') || 'None'}
            </Text>
          </View>
        )}
      </View>
      
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Cache helps load city information faster on repeat visits
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
  section: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: 'rgba(0,0,0,0.1)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  cacheActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    elevation: 1,
    shadowColor: 'rgba(0,0,0,0.1)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  cacheStats: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  statsText: {
    fontSize: 14,
    marginBottom: 4,
  },
}); 