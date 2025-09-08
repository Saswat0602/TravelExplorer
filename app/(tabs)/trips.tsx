import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CustomHeader } from '../../components/CustomHeader';
import { getAllTrips } from '../../database/Repository/tripRepository';
import { useTheme } from '../../hooks/useThemeColor';

export default function TripsScreen() {
  const theme = useTheme();
  const [trips, setTrips] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      setIsLoading(true);
      const tripsData = await getAllTrips();
      setTrips(tripsData);
    } catch (error) {
      console.error('Error loading trips:', error);
      Alert.alert('Error', 'Failed to load trips');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning':
        return '#FFA500';
      case 'confirmed':
        return '#4CAF50';
      case 'completed':
        return '#2196F3';
      default:
        return theme.textSecondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'planning':
        return 'create-outline';
      case 'confirmed':
        return 'checkmark-circle-outline';
      case 'completed':
        return 'trophy-outline';
      default:
        return 'help-circle-outline';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleTripPress = (trip: any) => {
    router.push(`/trip/${trip.id}`);
  };

  const renderTripItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={[styles.tripItem, { backgroundColor: theme.card }]}
      onPress={() => handleTripPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.tripHeader}>
        <View style={styles.tripTitleContainer}>
          <Text style={[styles.tripName, { color: theme.text }]}>{item.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Ionicons 
              name={getStatusIcon(item.status)} 
              size={12} 
              color={getStatusColor(item.status)} 
            />
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
      </View>
      
      <View style={styles.tripDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={16} color={theme.textSecondary} />
          <Text style={[styles.detailText, { color: theme.text }]}>{item.destination}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color={theme.textSecondary} />
          <Text style={[styles.detailText, { color: theme.text }]}>
            {formatDate(item.start_date)} - {formatDate(item.end_date)}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="people-outline" size={16} color={theme.textSecondary} />
          <Text style={[styles.detailText, { color: theme.text }]}>
            {item.people} {item.people === 1 ? 'person' : 'people'} • {item.duration} days
          </Text>
        </View>
        
        {item.total_budget && (
          <View style={styles.detailRow}>
            <Ionicons name="wallet-outline" size={16} color={theme.textSecondary} />
            <Text style={[styles.detailText, { color: theme.tint, fontWeight: '600' }]}>
              ₹{item.total_budget.toLocaleString()}
            </Text>
          </View>
        )}
      </View>
      
      <View style={styles.tripFooter}>
        <Text style={[styles.createdDate, { color: theme.textSecondary }]}>
          Created {new Date(item.created_at).toLocaleDateString()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="map-outline" size={64} color={theme.textSecondary} />
      <Text style={[styles.emptyStateText, { color: theme.text }]}>
        No trips planned yet
      </Text>
      <Text style={[styles.emptyStateSubtext, { color: theme.textSecondary }]}>
        Start planning your next adventure by exploring cities and creating your first trip
      </Text>
      <TouchableOpacity 
        style={[styles.exploreButton, { backgroundColor: theme.tint }]}
        onPress={() => router.push('/(tabs)/explore')}
      >
        <Text style={styles.exploreButtonText}>Explore Cities</Text>
      </TouchableOpacity>
    </View>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    listContainer: {
      padding: 16,
    },
    tripItem: {
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    tripHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    tripTitleContainer: {
      flex: 1,
      marginRight: 12,
    },
    tripName: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 8,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      alignSelf: 'flex-start',
    },
    statusText: {
      fontSize: 12,
      fontWeight: '600',
      marginLeft: 4,
    },
    tripDetails: {
      marginBottom: 12,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
    },
    detailText: {
      fontSize: 14,
      marginLeft: 8,
      flex: 1,
    },
    tripFooter: {
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: 12,
    },
    createdDate: {
      fontSize: 12,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 60,
      paddingHorizontal: 32,
    },
    emptyStateText: {
      fontSize: 20,
      fontWeight: '600',
      marginTop: 16,
      marginBottom: 8,
      textAlign: 'center',
    },
    emptyStateSubtext: {
      fontSize: 16,
      textAlign: 'center',
      marginBottom: 24,
      lineHeight: 22,
    },
    exploreButton: {
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 25,
    },
    exploreButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }]}>
        <CustomHeader title="Trips" />
        <Text style={[styles.detailText, { color: theme.text }]}>Loading trips...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <CustomHeader title="My Trips" />
      <FlatList
        data={trips}
        renderItem={renderTripItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        refreshing={isLoading}
        onRefresh={loadTrips}
      />
    </View>
  );
} 