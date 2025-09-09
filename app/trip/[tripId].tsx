import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { CalendarSync } from '../../components/CalendarSync';
import { CustomHeader } from '../../components/CustomHeader';
import { ExpenseTracker } from '../../components/ExpenseTracker';
import { ReminderManager } from '../../components/ReminderManager';
import { TripTimeline } from '../../components/TripTimeline';
import { getTripById, updateTrip } from '../../database/Repository/tripRepository';
import { useTheme } from '../../hooks/useThemeColor';
import { TripPlan } from '../../services/tripPlanningService';

export default function TripDetailsScreen() {
  const { tripId } = useLocalSearchParams();
  const theme = useTheme();
  const [trip, setTrip] = useState<any>(null);
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'itinerary' | 'expenses' | 'calendar'>('overview');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    loadTripDetails();
  }, [tripId]);

  const loadTripDetails = async () => {
    try {
      setIsLoading(true);
      const tripData = await getTripById(Number(tripId));
      if (tripData) {
        setTrip(tripData);
        if (tripData.trip_plan_data) {
          setTripPlan(JSON.parse(tripData.trip_plan_data));
        }
      }
    } catch (error) {
      console.error('Error loading trip details:', error);
      Alert.alert('Error', 'Failed to load trip details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!trip) return;
    
    try {
      setIsUpdating(true);
      await updateTrip({
        ...trip,
        status: newStatus
      });
      
      setTrip({ ...trip, status: newStatus });
      setShowStatusModal(false);
      Alert.alert('Success', 'Trip status updated successfully');
    } catch (error) {
      console.error('Error updating trip status:', error);
      Alert.alert('Error', 'Failed to update trip status');
    } finally {
      setIsUpdating(false);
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

  // Get current tab content for FlatList
  const getCurrentTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'itinerary':
        return renderItinerary();
      case 'expenses':
        return renderExpenses();
      case 'calendar':
        return renderCalendar();
      default:
        return renderOverview();
    }
  };

  // Create data for FlatList (single item containing the tab content)
  const flatListData = [{ id: 'tab-content', content: getCurrentTabContent() }];

  const renderOverview = () => (
    <View style={styles.tabContent}>
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Trip Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Destination:</Text>
          <Text style={[styles.summaryValue, { color: theme.text }]}>{trip?.destination}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Duration:</Text>
          <Text style={[styles.summaryValue, { color: theme.text }]}>
            {trip?.duration ? `${trip.duration} days` : 'Not specified'}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>People:</Text>
          <Text style={[styles.summaryValue, { color: theme.text }]}>
            {trip?.people ? `${trip.people} people` : 'Not specified'}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Start Date:</Text>
          <Text style={[styles.summaryValue, { color: theme.text }]}>{trip?.start_date}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Total Budget:</Text>
          <Text style={[styles.summaryValue, { color: theme.tint, fontWeight: 'bold' }]}>
            ₹{trip?.total_budget?.toLocaleString() || 'Not specified'}
          </Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Status:</Text>
          <TouchableOpacity 
            style={[styles.statusButton, { backgroundColor: getStatusColor(trip?.status) + '20' }]}
            onPress={() => setShowStatusModal(true)}
          >
            <Ionicons 
              name={getStatusIcon(trip?.status)} 
              size={16} 
              color={getStatusColor(trip?.status)} 
            />
            <Text style={[styles.statusButtonText, { color: getStatusColor(trip?.status) }]}>
              {trip?.status?.charAt(0).toUpperCase() + trip?.status?.slice(1)}
            </Text>
            <Ionicons name="chevron-down" size={16} color={getStatusColor(trip?.status)} />
          </TouchableOpacity>
        </View>
      </View>

      {tripPlan?.summary && (
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Highlights</Text>
          {tripPlan.summary.highlights.map((highlight, index) => (
            <View key={index} style={styles.highlightItem}>
              <Ionicons name="star" size={16} color={theme.tint} />
              <Text style={[styles.highlightText, { color: theme.text }]}>{highlight}</Text>
            </View>
          ))}
        </View>
      )}

      {tripPlan?.summary && (
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Travel Tips</Text>
          {tripPlan.summary.tips.map((tip, index) => (
            <View key={index} style={styles.tipItem}>
              <Ionicons name="bulb" size={16} color={theme.tint} />
              <Text style={[styles.tipText, { color: theme.text }]}>{tip}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  const renderItinerary = () => (
    <View style={styles.tabContent}>
      {tripPlan?.days.map((day, index) => (
        <View key={index} style={[styles.dayCard, { backgroundColor: theme.card }]}>
          <View style={styles.dayHeader}>
            <Text style={[styles.dayTitle, { color: theme.text }]}>Day {day.day}</Text>
            <Text style={[styles.dayDate, { color: theme.textSecondary }]}>{day.date}</Text>
          </View>
          
          <View style={styles.activitiesSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Activities</Text>
            {day.activities.map((activity, actIndex) => (
              <View key={actIndex} style={styles.activityItem}>
                <Ionicons name="checkmark-circle" size={16} color={theme.tint} />
                <Text style={[styles.activityText, { color: theme.text }]}>{activity}</Text>
              </View>
            ))}
          </View>

          <View style={styles.placesSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Places to Visit</Text>
            {day.places.map((place, placeIndex) => (
              <View key={placeIndex} style={styles.placeItem}>
                <View style={styles.placeHeader}>
                  <Text style={[styles.placeName, { color: theme.text }]}>{place.name}</Text>
                  <View style={styles.ratingContainer}>
                    <Ionicons name="star" size={14} color="#FFD700" />
                    <Text style={[styles.rating, { color: theme.text }]}>{place.rating}</Text>
                  </View>
                </View>
                <Text style={[styles.placeDescription, { color: theme.textSecondary }]}>
                  {place.description}
                </Text>
                <View style={styles.placeDetails}>
                  <Text style={[styles.placeDetail, { color: theme.textSecondary }]}>
                    ⏱️ {place.estimatedTime}
                  </Text>
                  <Text style={[styles.placeDetail, { color: theme.textSecondary }]}>
                    💰 {place.entryFee}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.mealsSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Meals</Text>
            {day.meals.breakfast && (
              <View style={styles.mealItem}>
                <Text style={[styles.mealType, { color: theme.tint }]}>Breakfast:</Text>
                <Text style={[styles.mealText, { color: theme.text }]}>{day.meals.breakfast}</Text>
              </View>
            )}
            {day.meals.lunch && (
              <View style={styles.mealItem}>
                <Text style={[styles.mealType, { color: theme.tint }]}>Lunch:</Text>
                <Text style={[styles.mealText, { color: theme.text }]}>{day.meals.lunch}</Text>
              </View>
            )}
            {day.meals.dinner && (
              <View style={styles.mealItem}>
                <Text style={[styles.mealType, { color: theme.tint }]}>Dinner:</Text>
                <Text style={[styles.mealText, { color: theme.text }]}>{day.meals.dinner}</Text>
              </View>
            )}
          </View>

          <View style={styles.dayFooter}>
            <Text style={[styles.dayCost, { color: theme.tint }]}>
              Estimated Cost: ₹{day.estimatedCost.toLocaleString()}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderExpenses = () => (
    <View style={styles.tabContent}>
      {tripPlan?.summary && (
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Total Trip Cost</Text>
          <Text style={[styles.totalCost, { color: theme.tint }]}>
            ₹{tripPlan.summary.totalCost.toLocaleString()}
          </Text>
        </View>
      )}

      {tripPlan?.summary?.costBreakdown && (
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Cost Breakdown</Text>
          {Object.entries(tripPlan.summary.costBreakdown).map(([category, amount]) => (
            <View key={category} style={styles.costRow}>
              <Text style={[styles.costCategory, { color: theme.text }]}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </Text>
              <Text style={[styles.costAmount, { color: theme.text }]}>
                ₹{amount.toLocaleString()}
              </Text>
            </View>
          ))}
        </View>
      )}

      {tripPlan?.accommodations && tripPlan.accommodations.length > 0 && (
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Accommodations</Text>
          {tripPlan.accommodations.map((accommodation, index) => (
            <View key={index} style={styles.accommodationItem}>
              <View style={styles.accommodationHeader}>
                <Text style={[styles.accommodationName, { color: theme.text }]}>
                  {accommodation.name}
                </Text>
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text style={[styles.rating, { color: theme.text }]}>{accommodation.rating}</Text>
                </View>
              </View>
              <Text style={[styles.accommodationType, { color: theme.textSecondary }]}>
                {accommodation.type} • {accommodation.location}
              </Text>
              <Text style={[styles.accommodationPrice, { color: theme.tint }]}>
                ₹{accommodation.price.toLocaleString()} per night
              </Text>
              <View style={styles.amenitiesContainer}>
                {accommodation.amenities.map((amenity, amenityIndex) => (
                  <View key={amenityIndex} style={styles.amenityChip}>
                    <Text style={[styles.amenityText, { color: theme.textSecondary }]}>
                      {amenity}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      )}

      {tripPlan?.transportation && tripPlan.transportation.length > 0 && (
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Transportation</Text>
          {tripPlan.transportation.map((transport, index) => (
            <View key={index} style={styles.transportItem}>
              <View style={styles.transportHeader}>
                <Text style={[styles.transportType, { color: theme.text }]}>{transport.type}</Text>
                <Text style={[styles.transportCost, { color: theme.tint }]}>
                  ₹{transport.cost.toLocaleString()}
                </Text>
              </View>
              <Text style={[styles.transportDescription, { color: theme.textSecondary }]}>
                {transport.description}
              </Text>
              <Text style={[styles.transportDuration, { color: theme.textSecondary }]}>
                Duration: {transport.duration}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Actual Expense Tracker */}
      <ExpenseTracker
        tripId={trip.id}
        tripName={trip.name}
        onExpenseAdded={loadTripDetails}
        disableFlatList={true}
      />
    </View>
  );

  const renderCalendar = () => {
    if (!trip) return null;
    
    return (
      <View style={styles.tabContent}>
        {/* Calendar Sync Component */}
        <CalendarSync
          trip={{
            id: trip.id,
            name: trip.name,
            destination: trip.destination,
            startDate: trip.start_date,
            endDate: trip.end_date,
            description: trip.description,
          }}
          onSyncComplete={(result) => {
            if (result.success) {
              console.log('Trip synced to calendar successfully');
            }
          }}
        />

        {/* Trip Timeline */}
        <TripTimeline
          trip={{
            id: trip.id,
            name: trip.name,
            destination: trip.destination,
            startDate: trip.start_date,
            endDate: trip.end_date,
            description: trip.description,
          }}
          onEventPress={(event) => {
            console.log('Timeline event pressed:', event);
          }}
          disableFlatList={true}
        />

        {/* Reminder Manager */}
        <ReminderManager
          trip={{
            id: trip.id,
            name: trip.name,
            destination: trip.destination,
            startDate: trip.start_date,
            endDate: trip.end_date,
          }}
          onReminderCreated={(reminder) => {
            console.log('Reminder created:', reminder);
          }}
        />
      </View>
    );
  };

  const renderStatusModal = () => (
    <Modal visible={showStatusModal} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Update Trip Status</Text>
          
          <View style={styles.statusOptions}>
            {[
              { key: 'planning', label: 'Planning', description: 'Trip is being planned' },
              { key: 'confirmed', label: 'Confirmed', description: 'Trip is confirmed and ready' },
              { key: 'completed', label: 'Completed', description: 'Trip has been completed' }
            ].map((status) => (
              <TouchableOpacity
                key={status.key}
                style={[
                  styles.statusOption,
                  trip?.status === status.key && styles.selectedStatusOption,
                  { borderColor: getStatusColor(status.key) }
                ]}
                onPress={() => handleStatusUpdate(status.key)}
                disabled={isUpdating}
              >
                <View style={styles.statusOptionContent}>
                  <View style={styles.statusOptionHeader}>
                    <Ionicons 
                      name={getStatusIcon(status.key)} 
                      size={20} 
                      color={getStatusColor(status.key)} 
                    />
                    <Text style={styles.statusOptionLabel}>
                      {status.label}
                    </Text>
                    {trip?.status === status.key && (
                      <Ionicons name="checkmark-circle" size={20} color="#007AFF" />
                    )}
                  </View>
                  <Text style={styles.statusOptionDescription}>
                    {status.description}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
          
          <TouchableOpacity
            style={styles.modalButton}
            onPress={() => setShowStatusModal(false)}
          >
            <Text style={styles.modalButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

const styles = StyleSheet.create({
  container: {
    flex: 1,
      backgroundColor: theme.background,
    },
    tabs: {
      flexDirection: 'row',
      backgroundColor: theme.card,
      marginHorizontal: 16,
      marginTop: 16,
      borderRadius: 12,
      padding: 4,
    },
    tab: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
      borderRadius: 8,
    },
    activeTab: {
      backgroundColor: theme.tint,
    },
    tabText: {
      fontSize: 14,
      fontWeight: '600',
    },
    activeTabText: {
      color: '#FFFFFF',
    },
    inactiveTabText: {
      color: theme.textSecondary,
    },
    tabContent: {
      padding: 16,
    },
    card: {
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 12,
    },
    summaryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    summaryLabel: {
      fontSize: 14,
    },
    summaryValue: {
      fontSize: 14,
      fontWeight: '500',
    },
    highlightItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    highlightText: {
      marginLeft: 8,
      fontSize: 14,
    },
    tipItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 8,
    },
    tipText: {
      marginLeft: 8,
      fontSize: 14,
      flex: 1,
    },
    dayCard: {
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    dayHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    dayTitle: {
      fontSize: 18,
      fontWeight: 'bold',
    },
    dayDate: {
      fontSize: 14,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 8,
      marginTop: 12,
    },
    activitiesSection: {
      marginBottom: 16,
    },
    activityItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
    },
    activityText: {
      marginLeft: 8,
      fontSize: 14,
    },
    placesSection: {
      marginBottom: 16,
    },
    placeItem: {
      marginBottom: 12,
      padding: 12,
      backgroundColor: theme.background,
      borderRadius: 8,
    },
    placeHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    placeName: {
      fontSize: 16,
      fontWeight: '600',
      flex: 1,
    },
    ratingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    rating: {
      marginLeft: 4,
      fontSize: 14,
    },
    placeDescription: {
      fontSize: 14,
      marginBottom: 8,
    },
    placeDetails: {
      flexDirection: 'row',
      gap: 16,
    },
    placeDetail: {
      fontSize: 12,
    },
    mealsSection: {
      marginBottom: 16,
    },
    mealItem: {
      marginBottom: 6,
    },
    mealType: {
      fontSize: 14,
      fontWeight: '600',
    },
    mealText: {
      fontSize: 14,
      marginTop: 2,
    },
    dayFooter: {
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: 12,
    alignItems: 'center',
  },
    dayCost: {
      fontSize: 16,
      fontWeight: 'bold',
    },
    totalCost: {
    fontSize: 24,
    fontWeight: 'bold',
      textAlign: 'center',
      marginTop: 8,
    },
    costRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    costCategory: {
      fontSize: 14,
    },
    costAmount: {
      fontSize: 14,
      fontWeight: '600',
    },
    accommodationItem: {
      marginBottom: 16,
      padding: 12,
      backgroundColor: theme.background,
      borderRadius: 8,
    },
    accommodationHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    accommodationName: {
      fontSize: 16,
      fontWeight: '600',
      flex: 1,
    },
    accommodationType: {
      fontSize: 14,
      marginBottom: 4,
    },
    accommodationPrice: {
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 8,
    },
    amenitiesContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    amenityChip: {
      backgroundColor: theme.tint + '20',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    amenityText: {
      fontSize: 12,
    },
    transportItem: {
      marginBottom: 12,
      padding: 12,
      backgroundColor: theme.background,
      borderRadius: 8,
    },
    transportHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    transportType: {
      fontSize: 16,
      fontWeight: '600',
    },
    transportCost: {
    fontSize: 16,
      fontWeight: 'bold',
    },
    transportDescription: {
      fontSize: 14,
      marginBottom: 4,
    },
    transportDuration: {
      fontSize: 12,
    },
    statusButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      alignSelf: 'flex-start',
    },
    statusButtonText: {
      fontSize: 14,
      fontWeight: '600',
      marginLeft: 6,
      marginRight: 4,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 24,
      maxHeight: '80%',
      backgroundColor: '#FFFFFF',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
      elevation: 10,
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: 'bold',
      marginBottom: 24,
      textAlign: 'center',
      color: '#1A1A1A',
    },
    statusOptions: {
      marginBottom: 20,
    },
    statusOption: {
      borderWidth: 2,
      borderRadius: 12,
      marginBottom: 12,
      padding: 16,
      backgroundColor: '#FFFFFF',
    },
    selectedStatusOption: {
      backgroundColor: '#E3F2FD',
    },
    statusOptionContent: {
      flex: 1,
    },
    statusOptionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
    },
    statusOptionLabel: {
      fontSize: 16,
      fontWeight: '600',
      marginLeft: 12,
      flex: 1,
      color: '#1A1A1A',
    },
    statusOptionDescription: {
      fontSize: 14,
      marginLeft: 32,
      color: '#666666',
    },
    modalButton: {
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      backgroundColor: '#007AFF',
      marginTop: 8,
    },
    modalButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
  },
}); 

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.tint} />
        <Text style={[styles.summaryValue, { marginTop: 16 }]}>Loading trip details...</Text>
      </View>
    );
  }

  if (!trip) {
    return (
      <View style={styles.container}>
        <CustomHeader title="Trip Details" />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={[styles.summaryValue, { color: theme.text }]}>Trip not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader title={`${trip.destination} Trip`} />
      
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'overview' ? styles.activeTabText : styles.inactiveTabText
          ]}>
            Overview
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'itinerary' && styles.activeTab]}
          onPress={() => setActiveTab('itinerary')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'itinerary' ? styles.activeTabText : styles.inactiveTabText
          ]}>
            Itinerary
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'expenses' && styles.activeTab]}
          onPress={() => setActiveTab('expenses')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'expenses' ? styles.activeTabText : styles.inactiveTabText
          ]}>
            Expenses
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'calendar' && styles.activeTab]}
          onPress={() => setActiveTab('calendar')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'calendar' ? styles.activeTabText : styles.inactiveTabText
          ]}>
            Calendar
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={flatListData}
        renderItem={({ item }) => item.content}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      />
      
      {renderStatusModal()}
    </View>
  );
} 