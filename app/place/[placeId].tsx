import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Linking,
    Platform,
    RefreshControl,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { PlacesMap } from '../../components/PlacesMap';
import { WeatherForecast } from '../../components/WeatherForecast';
import { incrementVisitCount, toggleFavoritePlace } from '../../database/Repository/placeRepository';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useTheme } from '../../hooks/useThemeColor';
import { openTripMapService } from '../../services/openTripMapService';
import { weatherService } from '../../services/weatherService';
import {
    clearCurrentOpenTripPlace,
    setCurrentOpenTripPlace,
    setError,
    setLoading
} from '../../store/slices/placesSlice';

// const { width, height } = Dimensions.get('window'); // Unused for now

export default function PlaceDetailScreen() {
  const { placeId } = useLocalSearchParams();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  
  const { currentOpenTripPlace, isLoading, error } = useAppSelector((state: any) => state.places);
  const [refreshing, setRefreshing] = useState(false);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [nearbyPlaces, setNearbyPlaces] = useState<any[]>([]);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    if (placeId) {
      loadPlaceDetails(placeId as string);
    }

    return () => {
      dispatch(clearCurrentOpenTripPlace());
    };
  }, [placeId]);

  const loadWeatherData = async () => {
    try {
      setWeatherLoading(true);
      if (currentOpenTripPlace?.point?.lat && currentOpenTripPlace?.point?.lon) {
        const weather = await weatherService.getPlaceWeather(
          currentOpenTripPlace.point.lat,
          currentOpenTripPlace.point.lon
        );
        setWeatherData(weather);
      }
    } catch (error) {
      console.error('Error loading weather data:', error);
    } finally {
      setWeatherLoading(false);
    }
  };

  const loadPlaceDetails = async (xid: string) => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      
      const placeDetails = await openTripMapService.getPlaceDetails(xid);
      dispatch(setCurrentOpenTripPlace(placeDetails));
      
      // Increment visit count
      await incrementVisitCount(xid);
      
      // Load weather data after place details are loaded
      if (placeDetails?.point?.lat && placeDetails?.point?.lon) {
        loadWeatherData();
        loadNearbyPlaces(placeDetails.point.lat, placeDetails.point.lon);
      }
    } catch (error: any) {
      console.error('Error loading place details:', error);
      dispatch(setError(error.message || 'Failed to load place details'));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const loadNearbyPlaces = async (latitude: number, longitude: number) => {
    try {
      const places = await openTripMapService.getPlacesByRadius(
        latitude,
        longitude,
        5000, // 5km radius
        10 // limit to 10 places
      );
      setNearbyPlaces(places);
    } catch (error) {
      console.error('Error loading nearby places:', error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!placeId) return;
    
    try {
      const success = await toggleFavoritePlace(placeId as string);
      if (success) {
        setIsFavorite(!isFavorite);
        Alert.alert(
          'Success',
          isFavorite ? 'Removed from favorites' : 'Added to favorites'
        );
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      Alert.alert('Error', 'Failed to update favorite status');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (placeId) {
      await loadPlaceDetails(placeId as string);
    }
    setRefreshing(false);
  };

  const handleShare = async () => {
    if (!currentOpenTripPlace) return;

    try {
      const shareMessage = `Check out ${currentOpenTripPlace.name}!\n\n${currentOpenTripPlace.wikipedia_extracts?.text || 'A great place to visit!'}\n\nLocation: ${currentOpenTripPlace.address?.city}, ${currentOpenTripPlace.address?.country}`;
      
      await Share.share({
        message: shareMessage,
        title: currentOpenTripPlace.name,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleNavigate = () => {
    if (!currentOpenTripPlace) return;

    const { lat, lon } = currentOpenTripPlace.point;
    const label = encodeURIComponent(currentOpenTripPlace.name);
    
    const url = Platform.select({
      ios: `maps://app?daddr=${lat},${lon}&q=${label}`,
      android: `geo:${lat},${lon}?q=${label}`,
    });

    Linking.canOpenURL(url!).then((supported) => {
      if (supported) {
        Linking.openURL(url!);
      } else {
        // Fallback to Google Maps web
        const webUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
        Linking.openURL(webUrl);
      }
    });
  };

  const handleOpenWikipedia = () => {
    if (!currentOpenTripPlace?.wikipedia) return;
    Linking.openURL(currentOpenTripPlace.wikipedia);
  };

  const handleOpenWebsite = () => {
    if (!currentOpenTripPlace?.url) return;
    Linking.openURL(currentOpenTripPlace.url);
  };

  if (isLoading && !currentOpenTripPlace) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.text }]}>
            Loading place details...
          </Text>
        </View>
      </View>
    );
  }

  if (error && !currentOpenTripPlace) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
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
              onPress={() => placeId && loadPlaceDetails(placeId as string)}
            >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!currentOpenTripPlace) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorMessage, { color: theme.textSecondary }]}>
          Place not found
        </Text>
      </View>
    );
  }

  const place = currentOpenTripPlace;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleToggleFavorite}
          >
            <Ionicons 
              name={isFavorite ? "heart" : "heart-outline"} 
              size={24} 
              color={isFavorite ? "#FF6B6B" : theme.text} 
            />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowMap(!showMap)}
          >
            <Ionicons name="map-outline" size={24} color={theme.text} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleShare}
          >
            <Ionicons name="share-outline" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        {place.image && (
          <View style={styles.heroContainer}>
            <Image
              source={{ uri: place.image }}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.7)']}
              style={styles.heroGradient}
            />
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>{place.name}</Text>
              {place.address && (
                <Text style={styles.heroSubtitle}>
                  {place.address.city}, {place.address.country}
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Interactive Map */}
        {showMap && place.point && (
          <View style={styles.mapContainer}>
            <PlacesMap
              places={[
                {
                  id: place.xid,
                  name: place.name,
                  latitude: place.point.lat,
                  longitude: place.point.lon,
                  category: place.kinds,
                  rating: place.rate,
                  address: place.address ? `${place.address.city}, ${place.address.country}` : undefined,
                  isFavorite: isFavorite,
                },
                ...nearbyPlaces.map(p => ({
                  id: p.xid,
                  name: p.name,
                  latitude: p.point.lat,
                  longitude: p.point.lon,
                  category: p.kinds,
                  rating: p.rate,
                  distance: p.dist,
                }))
              ]}
              initialRegion={{
                latitude: place.point.lat,
                longitude: place.point.lon,
                latitudeDelta: 0.02,
                longitudeDelta: 0.02,
              }}
              selectedPlaceId={place.xid}
              onPlacePress={(selectedPlace) => {
                if (selectedPlace.id !== place.xid) {
                  router.push(`/place/${selectedPlace.id}`);
                }
              }}
              height={250}
            />
          </View>
        )}

        {/* Main Content */}
        <View style={styles.content}>
          {/* Rating and Stats */}
          <View style={styles.statsContainer}>
            {place.rate && (
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={20} color="#FFD700" />
                <Text style={[styles.ratingText, { color: theme.text }]}>
                  {place.rate}/5
                </Text>
              </View>
            )}
            
            {isFavorite && (
              <View style={styles.favoriteBadge}>
                <Ionicons name="heart" size={16} color="#FF6B6B" />
                <Text style={[styles.favoriteText, { color: "#FF6B6B" }]}>
                  Favorite
                </Text>
              </View>
            )}
          </View>

          {/* Description */}
          {place.wikipedia_extracts?.text && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                About
              </Text>
              <Text style={[styles.description, { color: theme.textSecondary }]}>
                {place.wikipedia_extracts.text}
              </Text>
            </View>
          )}

          {/* Address */}
          {place.address && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Location
              </Text>
              <View style={styles.addressContainer}>
                <Ionicons name="location" size={20} color={theme.primary} />
                <View style={styles.addressText}>
                  {place.address.road && (
                    <Text style={[styles.addressLine, { color: theme.textSecondary }]}>
                      {place.address.house_number} {place.address.road}
                    </Text>
                  )}
                  <Text style={[styles.addressLine, { color: theme.textSecondary }]}>
                    {place.address.city}, {place.address.state} {place.address.postcode}
                  </Text>
                  <Text style={[styles.addressLine, { color: theme.textSecondary }]}>
                    {place.address.country}
                  </Text>
                </View>
              </View>
              
              {/* Navigation Button */}
              <TouchableOpacity
                style={[styles.navigateButton, { backgroundColor: theme.primary }]}
                onPress={handleNavigate}
              >
                <Ionicons name="navigate" size={20} color="white" />
                <Text style={styles.navigateButtonText}>Navigate to Location</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Weather */}
          {weatherData && (
            <View style={styles.section}>
              <WeatherForecast
                weatherData={weatherData}
                title="Local Weather"
                showAQI={true}
                onRefresh={loadWeatherData}
                loading={weatherLoading}
              />
            </View>
          )}

          {/* Categories */}
          {place.kinds && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Categories
              </Text>
              <View style={styles.categoriesContainer}>
                {place.kinds.split(',').slice(0, 5).map((kind: string, index: number) => (
                  <View
                    key={index}
                    style={[styles.categoryTag, { backgroundColor: theme.primary }]}
                  >
                    <Text style={styles.categoryText}>
                      {kind.trim().replace(/_/g, ' ')}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.primary }]}
              onPress={handleNavigate}
            >
              <Ionicons name="navigate" size={20} color="white" />
              <Text style={styles.actionButtonText}>Navigate</Text>
            </TouchableOpacity>

            {place.wikipedia && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.secondary }]}
                onPress={handleOpenWikipedia}
              >
                <Ionicons name="library" size={20} color="white" />
                <Text style={styles.actionButtonText}>Wikipedia</Text>
              </TouchableOpacity>
            )}

            {place.url && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.secondary }]}
                onPress={handleOpenWebsite}
              >
                <Ionicons name="globe" size={20} color="white" />
                <Text style={styles.actionButtonText}>Website</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Nearby Places */}
          {nearbyPlaces.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Nearby Places
              </Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.nearbyPlacesContainer}
              >
                {nearbyPlaces.slice(0, 5).map((nearbyPlace, index) => (
                  <TouchableOpacity
                    key={nearbyPlace.xid}
                    style={[styles.nearbyPlaceCard, { backgroundColor: theme.surface }]}
                    onPress={() => router.push(`/place/${nearbyPlace.xid}`)}
                  >
                    <Image
                      source={{ 
                        uri: nearbyPlace.image || `https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=200&h=120&fit=crop&q=80&${index}` 
                      }}
                      style={styles.nearbyPlaceImage}
                      resizeMode="cover"
                    />
                    <View style={styles.nearbyPlaceInfo}>
                      <Text style={[styles.nearbyPlaceName, { color: theme.text }]} numberOfLines={2}>
                        {nearbyPlace.name}
                      </Text>
                      <View style={styles.nearbyPlaceMeta}>
                        {nearbyPlace.rate && (
                          <View style={styles.nearbyRatingContainer}>
                            <Ionicons name="star" size={12} color="#FFD700" />
                            <Text style={[styles.nearbyRatingText, { color: theme.textSecondary }]}>
                              {nearbyPlace.rate}
                            </Text>
                          </View>
                        )}
                        <Text style={[styles.nearbyDistanceText, { color: theme.textSecondary }]}>
                          {(nearbyPlace.dist / 1000).toFixed(1)}km
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Additional Info */}
          {place.bbox && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Coordinates
              </Text>
              <Text style={[styles.coordinatesText, { color: theme.textSecondary }]}>
                Latitude: {place.point.lat.toFixed(6)}
              </Text>
              <Text style={[styles.coordinatesText, { color: theme.textSecondary }]}>
                Longitude: {place.point.lon.toFixed(6)}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  backButton: {
    padding: 8,
  },
  headerActions: {
    flexDirection: 'row',
  },
  headerButton: {
    padding: 8,
    marginLeft: 10,
  },
  scrollView: {
    flex: 1,
  },
  heroContainer: {
    height: 300,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  heroContent: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  heroSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  content: {
    padding: 20,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 5,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  addressText: {
    marginLeft: 10,
    flex: 1,
  },
  addressLine: {
    fontSize: 16,
    lineHeight: 22,
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  categoryText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  coordinatesText: {
    fontSize: 14,
    marginBottom: 2,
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
  navigateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 12,
  },
  navigateButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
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
  mapContainer: {
    margin: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  favoriteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  favoriteText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  nearbyPlacesContainer: {
    paddingRight: 20,
  },
  nearbyPlaceCard: {
    width: 160,
    marginRight: 12,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: 'rgba(0,0,0,0.1)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  nearbyPlaceImage: {
    width: '100%',
    height: 80,
  },
  nearbyPlaceInfo: {
    padding: 12,
  },
  nearbyPlaceName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    lineHeight: 18,
  },
  nearbyPlaceMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nearbyRatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nearbyRatingText: {
    fontSize: 12,
    marginLeft: 4,
  },
  nearbyDistanceText: {
    fontSize: 12,
    fontWeight: '500',
  },
}); 