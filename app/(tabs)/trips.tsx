import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CustomHeader } from '../../components/CustomHeader';
import { TestDataButton } from '../../components/TestDataButton';
import { deleteTrip, getAllTrips, getTripsByStatus, searchTrips } from '../../database/Repository/tripRepository';
import { useTheme } from '../../hooks/useThemeColor';

export default function TripsScreen() {
  const theme = useTheme();
  const [trips, setTrips] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'created_at' | 'start_date' | 'name' | 'total_budget'>('created_at');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showSortModal, setShowSortModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);

  useEffect(() => {
    loadTrips();
  }, [sortBy, sortOrder, filterStatus]);

  useEffect(() => {
    if (searchQuery.trim()) {
      handleSearch();
    } else {
      loadTrips();
    }
  }, [searchQuery, sortBy, sortOrder]);

  const loadTrips = async () => {
    try {
      setIsLoading(true);
      let tripsData;
      if (filterStatus === 'all') {
        tripsData = await getAllTrips(sortBy, sortOrder);
      } else {
        tripsData = await getTripsByStatus(filterStatus, sortBy, sortOrder);
      }
      setTrips(tripsData);
    } catch (error) {
      console.error('Error loading trips:', error);
      Alert.alert('Error', 'Failed to load trips');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadTrips();
      return;
    }
    
    try {
      setIsLoading(true);
      const searchResults = await searchTrips(searchQuery, sortBy, sortOrder);
      setTrips(searchResults);
    } catch (error) {
      console.error('Error searching trips:', error);
      Alert.alert('Error', 'Failed to search trips');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTrip = (trip: any) => {
    Alert.alert(
      'Delete Trip',
      `Are you sure you want to delete "${trip.name}"? This action cannot be undone.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTrip(trip.id);
              Alert.alert('Success', 'Trip deleted successfully');
              loadTrips(); // Reload trips after deletion
            } catch (error) {
              console.error('Error deleting trip:', error);
              Alert.alert('Error', 'Failed to delete trip');
            }
          },
        },
      ]
    );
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
    <View style={[styles.tripItem, { backgroundColor: theme.card }]}>
      <TouchableOpacity 
        style={styles.tripContent}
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
      
      <TouchableOpacity 
        style={[styles.deleteButton, { backgroundColor: '#FF4444' }]}
        onPress={() => handleDeleteTrip(item)}
      >
        <Ionicons name="trash-outline" size={18} color="white" />
      </TouchableOpacity>
    </View>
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
      
      {/* Development Test Data Button */}
      <TestDataButton onDataAdded={loadTrips} />
    </View>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    searchContainer: {
      padding: 16,
      paddingBottom: 8,
    },
    searchInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      marginBottom: 12,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      marginLeft: 8,
      marginRight: 8,
    },
    filterButtons: {
      flexDirection: 'row',
      gap: 8,
    },
    filterButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 12,
    },
    filterButtonText: {
      fontSize: 14,
      fontWeight: '600',
      marginLeft: 6,
    },
    listContainer: {
      padding: 16,
      paddingTop: 8,
    },
    tripItem: {
      borderRadius: 16,
      marginBottom: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
      flexDirection: 'row',
      overflow: 'hidden',
    },
    tripContent: {
      flex: 1,
      padding: 20,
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
    deleteButton: {
      width: 60,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 20,
      maxHeight: '80%',
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      marginBottom: 20,
      textAlign: 'center',
    },
    sortOptions: {
      marginBottom: 20,
    },
    sortSectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12,
    },
    sortOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      marginBottom: 8,
      backgroundColor: theme.background,
    },
    selectedSortOption: {
      backgroundColor: theme.tint + '20',
    },
    sortOptionText: {
      fontSize: 16,
    },
    modalButton: {
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    modalButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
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

  const renderSearchBar = () => (
    <View style={[styles.searchContainer, { backgroundColor: theme.card }]}>
      <View style={[styles.searchInputContainer, { backgroundColor: theme.background }]}>
        <Ionicons name="search" size={20} color={theme.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search trips..."
          placeholderTextColor={theme.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      
      <View style={styles.filterButtons}>
        <TouchableOpacity 
          style={[styles.filterButton, { backgroundColor: theme.background }]}
          onPress={() => setShowSortModal(true)}
        >
          <Ionicons name="swap-vertical" size={16} color={theme.text} />
          <Text style={[styles.filterButtonText, { color: theme.text }]}>Sort</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.filterButton, { backgroundColor: theme.background }]}
          onPress={() => setShowFilterModal(true)}
        >
          <Ionicons name="filter" size={16} color={theme.text} />
          <Text style={[styles.filterButtonText, { color: theme.text }]}>Filter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSortModal = () => (
    <Modal visible={showSortModal} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
          <Text style={[styles.modalTitle, { color: theme.text }]}>Sort Trips</Text>
          
          <View style={styles.sortOptions}>
            <Text style={[styles.sortSectionTitle, { color: theme.text }]}>Sort By:</Text>
            {[
              { key: 'created_at', label: 'Date Created' },
              { key: 'start_date', label: 'Start Date' },
              { key: 'name', label: 'Trip Name' },
              { key: 'total_budget', label: 'Budget' }
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[styles.sortOption, sortBy === option.key && styles.selectedSortOption]}
                onPress={() => setSortBy(option.key as any)}
              >
                <Text style={[styles.sortOptionText, { color: theme.text }]}>{option.label}</Text>
                {sortBy === option.key && <Ionicons name="checkmark" size={20} color={theme.tint} />}
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.sortOptions}>
            <Text style={[styles.sortSectionTitle, { color: theme.text }]}>Order:</Text>
            {[
              { key: 'DESC', label: 'Descending' },
              { key: 'ASC', label: 'Ascending' }
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[styles.sortOption, sortOrder === option.key && styles.selectedSortOption]}
                onPress={() => setSortOrder(option.key as any)}
              >
                <Text style={[styles.sortOptionText, { color: theme.text }]}>{option.label}</Text>
                {sortOrder === option.key && <Ionicons name="checkmark" size={20} color={theme.tint} />}
              </TouchableOpacity>
            ))}
          </View>
          
          <TouchableOpacity
            style={[styles.modalButton, { backgroundColor: theme.tint }]}
            onPress={() => setShowSortModal(false)}
          >
            <Text style={styles.modalButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderFilterModal = () => (
    <Modal visible={showFilterModal} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
          <Text style={[styles.modalTitle, { color: theme.text }]}>Filter & Search Trips</Text>
          
          <View style={styles.sortOptions}>
            <Text style={[styles.sortSectionTitle, { color: theme.text }]}>Search:</Text>
            <View style={[styles.searchInputContainer, { backgroundColor: theme.background }]}>
              <Ionicons name="search" size={20} color={theme.textSecondary} />
              <TextInput
                style={[styles.searchInput, { color: theme.text }]}
                placeholder="Search trips..."
                placeholderTextColor={theme.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
          </View>
          
          <View style={styles.sortOptions}>
            <Text style={[styles.sortSectionTitle, { color: theme.text }]}>Status:</Text>
            {[
              { key: 'all', label: 'All Trips' },
              { key: 'planning', label: 'Planning' },
              { key: 'confirmed', label: 'Confirmed' },
              { key: 'completed', label: 'Completed' }
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[styles.sortOption, filterStatus === option.key && styles.selectedSortOption]}
                onPress={() => setFilterStatus(option.key)}
              >
                <Text style={[styles.sortOptionText, { color: theme.text }]}>{option.label}</Text>
                {filterStatus === option.key && <Ionicons name="checkmark" size={20} color={theme.tint} />}
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.sortOptions}>
            <Text style={[styles.sortSectionTitle, { color: theme.text }]}>Sort By:</Text>
            {[
              { key: 'created_at', label: 'Date Created' },
              { key: 'start_date', label: 'Start Date' },
              { key: 'name', label: 'Trip Name' },
              { key: 'total_budget', label: 'Budget' }
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[styles.sortOption, sortBy === option.key && styles.selectedSortOption]}
                onPress={() => setSortBy(option.key as any)}
              >
                <Text style={[styles.sortOptionText, { color: theme.text }]}>{option.label}</Text>
                {sortBy === option.key && <Ionicons name="checkmark" size={20} color={theme.tint} />}
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.sortOptions}>
            <Text style={[styles.sortSectionTitle, { color: theme.text }]}>Order:</Text>
            {[
              { key: 'DESC', label: 'Descending' },
              { key: 'ASC', label: 'Ascending' }
            ].map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[styles.sortOption, sortOrder === option.key && styles.selectedSortOption]}
                onPress={() => setSortOrder(option.key as any)}
              >
                <Text style={[styles.sortOptionText, { color: theme.text }]}>{option.label}</Text>
                {sortOrder === option.key && <Ionicons name="checkmark" size={20} color={theme.tint} />}
              </TouchableOpacity>
            ))}
          </View>
          
          <TouchableOpacity
            style={[styles.modalButton, { backgroundColor: theme.tint }]}
            onPress={() => setShowFilterModal(false)}
          >
            <Text style={styles.modalButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <CustomHeader title="My Trips" />
      {renderSearchBar()}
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
      {renderSortModal()}
      {renderFilterModal()}
    </View>
  );
} 