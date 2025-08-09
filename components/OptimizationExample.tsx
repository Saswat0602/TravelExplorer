import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { createButtonAccessibility } from '../utils/accessibility';
import { analytics, getPerformanceInsights, trackEvent } from '../utils/analytics';
import {
    addBackgroundTask,
    backgroundProcessor,
    clearAllBackgroundTasks,
    getBackgroundTaskStatus
} from '../utils/backgroundProcessor';
import { BORDER_RADIUS, COMMON_STYLES, SPACING, TYPOGRAPHY } from '../utils/designSystem';
import {
    backupData,
    clearAllPersistedData,
    getStorageSize
} from '../utils/persistConfig';

export function OptimizationExample() {
  const theme = useTheme();
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [backgroundSyncEnabled, setBackgroundSyncEnabled] = useState(true);
  const [performanceData, setPerformanceData] = useState<any>(null);
  const [taskStatus, setTaskStatus] = useState<any>(null);
  const [storageInfo, setStorageInfo] = useState<any>(null);

  useEffect(() => {
    // Initialize analytics
    analytics.initialize({
      userId: 'example_user',
      enableCrashReporting: true,
      enablePerformanceMonitoring: true,
      enableApiMonitoring: true,
    });

    // Initialize background processor
    backgroundProcessor.initialize({
      enableBackgroundSync: true,
      enablePushNotifications: true,
      enableLocalNotifications: true,
      syncInterval: 5 * 60 * 1000, // 5 minutes for demo
    });

    // Load initial data
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Get performance insights
      const insights = getPerformanceInsights();
      setPerformanceData(insights);

      // Get task status
      const status = getBackgroundTaskStatus();
      setTaskStatus(status);

      // Get storage info
      const storage = await getStorageSize();
      setStorageInfo(storage);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleAnalyticsToggle = (enabled: boolean) => {
    setAnalyticsEnabled(enabled);
    trackEvent('analytics_toggled', { enabled });
    
    if (enabled) {
      analytics.initialize();
    }
  };

  const handleBackgroundSyncToggle = (enabled: boolean) => {
    setBackgroundSyncEnabled(enabled);
    trackEvent('background_sync_toggled', { enabled });
    
    if (enabled) {
      backgroundProcessor.start();
    } else {
      backgroundProcessor.stop();
    }
  };

  const addTestTask = () => {
    const task = {
      id: `test_task_${Date.now()}`,
      name: 'Test Background Task',
      priority: 'medium' as const,
      execute: async () => {
        // Simulate some work
        await new Promise(resolve => setTimeout(resolve, 2000));
        console.log('Test task completed');
      },
      retryCount: 0,
      maxRetries: 3,
      isRecurring: false,
    };

    addBackgroundTask(task);
    trackEvent('test_task_added');
    loadData(); // Refresh data
  };

  const createBackup = async () => {
    try {
      const backup = await backupData();
      Alert.alert('Success', 'Backup created successfully!');
      trackEvent('backup_created');
    } catch (error) {
      Alert.alert('Error', 'Failed to create backup');
      trackEvent('backup_failed', { error: error instanceof Error ? error.message : String(error) });
    }
  };

  const clearAllData = async () => {
    Alert.alert(
      'Clear All Data',
      'This will clear all persisted data. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllPersistedData();
              await clearAllBackgroundTasks();
              Alert.alert('Success', 'All data cleared successfully!');
              trackEvent('all_data_cleared');
              loadData(); // Refresh data
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data');
              trackEvent('clear_data_failed', { error: error instanceof Error ? error.message : String(error) });
            }
          },
        },
      ]
    );
  };

  const trackTestEvent = () => {
    trackEvent('test_event', { 
      timestamp: Date.now(),
      userAction: 'button_press' 
    });
    Alert.alert('Success', 'Test event tracked!');
  };

  const trackScreenView = () => {
    analytics.trackScreenView('OptimizationExample', { 
      source: 'demo' 
    });
    Alert.alert('Success', 'Screen view tracked!');
  };

  const trackUserAction = () => {
    analytics.trackUserAction('button_click', 'test_button', { 
      context: 'optimization_demo' 
    });
    Alert.alert('Success', 'User action tracked!');
  };

  const trackFeatureUsage = () => {
    analytics.trackFeatureUsage('optimization_demo', { 
      feature: 'analytics_dashboard' 
    });
    Alert.alert('Success', 'Feature usage tracked!');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>
        Optimization Features
      </Text>

      {/* Analytics Section */}
      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Analytics & Performance Monitoring
        </Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="analytics" size={24} color={theme.text} />
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              Analytics
            </Text>
          </View>
          <Switch
            value={analyticsEnabled}
            onValueChange={handleAnalyticsToggle}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor={theme.buttonText}
            {...createButtonAccessibility('Analytics toggle', 'Toggle analytics on or off')}
          />
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={trackTestEvent}
            {...createButtonAccessibility('Track test event', 'Track a test analytics event')}
          >
            <Ionicons name="pulse" size={20} color={theme.buttonText} />
            <Text style={[styles.buttonText, { color: theme.buttonText }]}>
              Track Event
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={trackScreenView}
            {...createButtonAccessibility('Track screen view', 'Track screen view analytics')}
          >
            <Ionicons name="eye" size={20} color={theme.buttonText} />
            <Text style={[styles.buttonText, { color: theme.buttonText }]}>
              Track Screen
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={trackUserAction}
            {...createButtonAccessibility('Track user action', 'Track user action analytics')}
          >
            <Ionicons name="person" size={20} color={theme.buttonText} />
            <Text style={[styles.buttonText, { color: theme.buttonText }]}>
              Track Action
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={trackFeatureUsage}
            {...createButtonAccessibility('Track feature usage', 'Track feature usage analytics')}
          >
            <Ionicons name="star" size={20} color={theme.buttonText} />
            <Text style={[styles.buttonText, { color: theme.buttonText }]}>
              Track Feature
            </Text>
          </TouchableOpacity>
        </View>

        {performanceData && (
          <View style={styles.metricsContainer}>
            <Text style={[styles.metricsTitle, { color: theme.text }]}>
              Performance Metrics
            </Text>
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                  API Response Time
                </Text>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {performanceData.averageApiResponseTime.toFixed(0)}ms
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                  Success Rate
                </Text>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {performanceData.apiSuccessRate.toFixed(1)}%
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                  Session Duration
                </Text>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {Math.round(performanceData.sessionDuration / 1000)}s
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                  Events/Session
                </Text>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {performanceData.eventsPerSession}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Background Processing Section */}
      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Background Processing
        </Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="sync" size={24} color={theme.text} />
            <Text style={[styles.settingLabel, { color: theme.text }]}>
              Background Sync
            </Text>
          </View>
          <Switch
            value={backgroundSyncEnabled}
            onValueChange={handleBackgroundSyncToggle}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor={theme.buttonText}
            {...createButtonAccessibility('Background sync toggle', 'Toggle background sync on or off')}
          />
        </View>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={addTestTask}
            {...createButtonAccessibility('Add test task', 'Add a test background task')}
          >
            <Ionicons name="add-circle" size={20} color={theme.buttonText} />
            <Text style={[styles.buttonText, { color: theme.buttonText }]}>
              Add Test Task
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.secondary }]}
            onPress={loadData}
            {...createButtonAccessibility('Refresh data', 'Refresh background task data')}
          >
            <Ionicons name="refresh" size={20} color={theme.buttonText} />
            <Text style={[styles.buttonText, { color: theme.buttonText }]}>
              Refresh
            </Text>
          </TouchableOpacity>
        </View>

        {taskStatus && (
          <View style={styles.metricsContainer}>
            <Text style={[styles.metricsTitle, { color: theme.text }]}>
              Task Status
            </Text>
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                  Total Tasks
                </Text>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {taskStatus.totalTasks}
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                  Processing
                </Text>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {taskStatus.processingTasks}
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                  Queued
                </Text>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {taskStatus.queuedTasks}
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                  Failed
                </Text>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {taskStatus.failedTasks}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* State Persistence Section */}
      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          State Persistence
        </Text>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={createBackup}
            {...createButtonAccessibility('Create backup', 'Create a backup of all data')}
          >
            <Ionicons name="save" size={20} color={theme.buttonText} />
            <Text style={[styles.buttonText, { color: theme.buttonText }]}>
              Create Backup
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.warning }]}
            onPress={clearAllData}
            {...createButtonAccessibility('Clear all data', 'Clear all persisted data')}
          >
            <Ionicons name="trash" size={20} color={theme.buttonText} />
            <Text style={[styles.buttonText, { color: theme.buttonText }]}>
              Clear All Data
            </Text>
          </TouchableOpacity>
        </View>

        {storageInfo && (
          <View style={styles.metricsContainer}>
            <Text style={[styles.metricsTitle, { color: theme.text }]}>
              Storage Information
            </Text>
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                  Total Keys
                </Text>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {storageInfo.totalKeys}
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                  Total Size
                </Text>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {(storageInfo.totalSize / 1024).toFixed(1)}KB
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                  Slices
                </Text>
                <Text style={[styles.metricValue, { color: theme.text }]}>
                  {Object.keys(storageInfo.sliceSizes).length}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Features Summary */}
      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Optimization Features
        </Text>
        
        <View style={styles.featuresList}>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              Comprehensive analytics and performance monitoring
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              Background data sync and processing
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              State persistence with Redux persist
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              Data backup and restore functionality
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              Task management with retry logic
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              Performance metrics and insights
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.md,
  },
  title: {
    fontSize: TYPOGRAPHY.h1.fontSize,
    fontWeight: TYPOGRAPHY.h1.fontWeight as any,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  section: {
    marginBottom: SPACING.md,
    ...COMMON_STYLES.card,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.h3.fontSize,
    fontWeight: TYPOGRAPHY.h3.fontWeight as any,
    marginBottom: SPACING.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingLabel: {
    fontSize: TYPOGRAPHY.body.fontSize,
    marginLeft: SPACING.sm,
  },
  buttonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    flex: 1,
    minWidth: 120,
  },
  buttonText: {
    fontSize: TYPOGRAPHY.button.fontSize,
    fontWeight: TYPOGRAPHY.button.fontWeight as any,
    marginLeft: SPACING.sm,
  },
  metricsContainer: {
    marginTop: SPACING.md,
  },
  metricsTitle: {
    fontSize: TYPOGRAPHY.h4.fontSize,
    fontWeight: TYPOGRAPHY.h4.fontWeight as any,
    marginBottom: SPACING.sm,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  metricItem: {
    flex: 1,
    minWidth: 80,
    alignItems: 'center',
    padding: SPACING.sm,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: BORDER_RADIUS.sm,
  },
  metricLabel: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  metricValue: {
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  featuresList: {
    gap: SPACING.sm,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
    marginLeft: SPACING.sm,
    flex: 1,
  },
}); 