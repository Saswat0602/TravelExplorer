import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { useAppSelector as useAppSelectorHook } from '../../../hooks/useAppSelector';
import { useTheme } from '../../../hooks/useThemeColor';
import { openTripMapService } from '../../../services/openTripMapService';
import {
    clearOpenTripPlaces,
    setError,
    setLoading,
    setOpenTripPlaces
} from '../../../store/slices/placesSlice';

export default function PlacesScreen() {
  const { cityId } = useLocalSearchParams();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  
  const { openTripPlaces, isLoading, error } = useAppSelectorHook((state: any) => state.places);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (cityId) {
      loadPlaces();
    }

    return () => {
      dispatch(clearOpenTripPlaces());
    };
  }, [cityId]);

  const loadPlaces = async () => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      
      // Use default coordinates for Delhi if no city info available
      const places = await openTripMapService.getPlacesByRadius(
        28.6139, // Delhi latitude
        77.2090, // Delhi longitude
        10000, // 10km radius
        50 // limit to 50 places
      );
      
      dispatch(setOpenTripPlaces(places));
    } catch (error: any) {
      console.error('Error loading places:', error);
      dispatch(setError(error.message || 'Failed to load places'));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPlaces();
    setRefreshing(false);
  };

  const renderPlaceItem = ({ item, index }: { item: any; index: number }) => (
    <TouchableOpacity
      style={[styles.placeCard, { backgroundColor: theme.surface }]}
      onPress={() => router.push(`/place/${item.xid}`)}
    >
      <Image
        source={{ 
          uri: item.image || `https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=300&fit=crop&q=80&${index}` 
        }}
        style={styles.placeImage}
        resizeMode="cover"
      />
      
      <View style={styles.placeInfo}>
        <View style={styles.placeHeader}>
          <Text style={[styles.placeName, { color: theme.text }]} numberOfLines={2}>
            {item.name}
          </Text>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={[styles.ratingText, { color: theme.textSecondary }]}>
              {item.rate}/5
            </Text>
          </View>
        </View>
        
        <Text style={[styles.placeCategory, { color: theme.textSecondary }]} numberOfLines={1}>
          {item.kinds.split(',').slice(0, 3).join(', ').replace(/_/g, ' ')}
        </Text>
        
        <View style={styles.placeMeta}>
          <View style={styles.distanceContainer}>
            <Ionicons name="location" size={14} color={theme.primary} />
            <Text style={[styles.distanceText, { color: theme.textSecondary }]}>
              {(item.dist / 1000).toFixed(1)}km away
            </Text>
          </View>
        </View>
      </View>
      
      <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={24} color={theme.text} />
      </TouchableOpacity>
      
      <Text style={[styles.headerTitle, { color: theme.text }]}>
        Places in City
      </Text>
      
      <View style={styles.headerSpacer} />
    </View>
  );

  if (isLoading && !openTripPlaces.length) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.text }]}>
            Loading places...
          </Text>
        </View>
      </View>
    );
  }

  if (error && !openTripPlaces.length) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        {renderHeader()}
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color={theme.error} />
          <Text style={[styles.errorTitle, { color: theme.text }]}>
            Oops! Something went wrong
          </Text>
          <Text style={[styles.errorMessage, { color: theme.textSecondary }]}>
            {error}
          </Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: theme.primary }]}
            onPress={loadPlaces}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {renderHeader()}
      
      <FlatList
        data={openTripPlaces}
        renderItem={renderPlaceItem}
        keyExtractor={(item) => item.xid}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="location-outline" size={64} color={theme.textSecondary} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              No places found
            </Text>
            <Text style={[styles.emptyMessage, { color: theme.textSecondary }]}>
              Try refreshing or check back later
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  listContainer: {
    padding: 20,
  },
  placeCard: {
    flexDirection: 'row',
    marginBottom: 16,
    borderRadius: 12,
    padding: 12,
    elevation: 2,
    shadowColor: 'rgba(0,0,0,0.1)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  placeImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
  },
  placeInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  placeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  placeName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    marginLeft: 4,
  },
  placeCategory: {
    fontSize: 14,
    marginBottom: 8,
  },
  placeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceText: {
    fontSize: 12,
    marginLeft: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 10,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: 16,
    textAlign: 'center',
  },
}); 