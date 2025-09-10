import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useOfflineStatus } from '../hooks/useOfflineStatus';
import { useTheme } from '../hooks/useThemeColor';
import { OfflineBanner } from './OfflineBanner';
import { OfflineStatusBar } from './OfflineStatusBar';

export function OfflineStatusExample() {
  const theme = useTheme();
  const { 
    isOnline, 
    networkState, 
    checkConnectivity, 
    handleOfflineAction,
    showOfflineMessage 
  } = useOfflineStatus();

  const handleOnlineAction = () => {
    handleOfflineAction(
      () => {
        // This would be your online action
        console.log('Performing online action...');
      },
      'This action requires an internet connection.'
    );
  };

  const handleDataSync = () => {
    handleOfflineAction(
      () => {
        // This would sync data
        console.log('Syncing data...');
      },
      'Data sync requires an internet connection.'
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Offline Banner at the top */}
      <OfflineBanner />
      
      <ScrollView style={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>
          Offline Status System
        </Text>

        {/* Network Status Card */}
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Network Status
          </Text>
          
          <View style={styles.statusRow}>
            <View style={[styles.statusIndicator, { 
              backgroundColor: isOnline ? theme.success : theme.error 
            }]} />
            <Text style={[styles.statusText, { color: theme.text }]}>
              {isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>

          <View style={styles.details}>
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              Connection Type: {networkState.type}
            </Text>
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              WiFi: {networkState.isWifi ? 'Yes' : 'No'}
            </Text>
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              Cellular: {networkState.isCellular ? 'Yes' : 'No'}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={checkConnectivity}
          >
            <Ionicons name="refresh" size={16} color={theme.buttonText} />
            <Text style={[styles.buttonText, { color: theme.buttonText }]}>
              Check Connectivity
            </Text>
          </TouchableOpacity>
        </View>

        {/* Offline Status Bar */}
        <OfflineStatusBar />

        {/* Action Examples */}
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Action Examples
          </Text>
          
          <TouchableOpacity
            style={[styles.actionButton, { 
              backgroundColor: isOnline ? theme.success : theme.warning 
            }]}
            onPress={handleOnlineAction}
          >
            <Ionicons 
              name={isOnline ? "cloud-done" : "cloud-offline"} 
              size={20} 
              color={theme.buttonText} 
            />
            <Text style={[styles.actionButtonText, { color: theme.buttonText }]}>
              Online Action
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { 
              backgroundColor: isOnline ? theme.primary : theme.warning 
            }]}
            onPress={handleDataSync}
          >
            <Ionicons 
              name={isOnline ? "sync" : "cloud-offline"} 
              size={20} 
              color={theme.buttonText} 
            />
            <Text style={[styles.actionButtonText, { color: theme.buttonText }]}>
              Sync Data
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.info }]}
            onPress={() => showOfflineMessage('You are currently offline')}
          >
            <Ionicons name="information-circle" size={20} color={theme.buttonText} />
            <Text style={[styles.actionButtonText, { color: theme.buttonText }]}>
              Show Offline Message
            </Text>
          </TouchableOpacity>
        </View>

        {/* Features List */}
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Features
          </Text>
          
          <View style={styles.featureList}>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={16} color={theme.success} />
              <Text style={[styles.featureText, { color: theme.textSecondary }]}>
                Real-time network status monitoring
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={16} color={theme.success} />
              <Text style={[styles.featureText, { color: theme.textSecondary }]}>
                Offline indicator in header
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={16} color={theme.success} />
              <Text style={[styles.featureText, { color: theme.textSecondary }]}>
                Animated offline banner
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={16} color={theme.success} />
              <Text style={[styles.featureText, { color: theme.textSecondary }]}>
                Compact status bar
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={16} color={theme.success} />
              <Text style={[styles.featureText, { color: theme.textSecondary }]}>
                Offline action handling
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={16} color={theme.success} />
              <Text style={[styles.featureText, { color: theme.textSecondary }]}>
                Theme-aware styling
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 100, // Account for banner
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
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
  },
  details: {
    marginBottom: 16,
  },
  detailText: {
    fontSize: 14,
    marginBottom: 4,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  featureList: {
    marginTop: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
}); 