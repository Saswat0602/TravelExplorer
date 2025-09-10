import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Linking,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import CityDetailsSkeleton from '../../components/CityDetailsSkeleton';
import { CityWeatherCard } from '../../components/CityWeatherCard';
import { PlacesMap } from '../../components/PlacesMap';
import { databaseService } from '../../database';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useTheme } from '../../hooks/useThemeColor';
import { openTripMapService } from '../../services/openTripMapService';
import { weatherService } from '../../services/weatherService';
import { RootState } from '../../store';
import { clearCityDetails, fetchCityDetails } from '../../store/slices/cityDetailsSlice';
import { setOpenTripPlaces, setError as setPlacesError, setLoading as setPlacesLoading } from '../../store/slices/placesSlice';

const { width, height } = Dimensions.get('window');
const HEADER_HEIGHT = 60;
const HERO_HEIGHT = 400;

// Enhanced theme colors for travel app
const travelTheme = {
  primary: '#2E86AB',
  secondary: '#A23B72',
  accent: '#F18F01',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  surface: '#FFFFFF',
  background: '#F8FAFC',
  border: '#E2E8F0',
  textPrimary: '#1A202C',
  textSecondary: '#4A5568',
  textMuted: '#718096',
  overlay: 'rgba(0,0,0,0.4)',
  cardShadow: 'rgba(0,0,0,0.1)',
};

export default function CityScreen() {
  const { cityId, cityData } = useLocalSearchParams();
  useTheme();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [localCityData, setLocalCityData] = useState<any>(null);
  const [weatherData, setWeatherData] = useState<any>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [showMapView, setShowMapView] = useState(true); // Show map by default

  const { currentCity, basicCityInfo, loading, error, fromCache } = useSelector(
    (state: RootState) => state.cityDetails
  );
  const { openTripPlaces, isLoading: placesLoading } = useSelector(
    (state: RootState) => state.places
  );
  const { user } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    // Handle city data from wishlist navigation
    if (cityData) {
      try {
        const parsedCityData = JSON.parse(cityData as string);
        setLocalCityData(parsedCityData);
      } catch (error) {
        console.error('Error parsing city data:', error);
      }
    }

    if (cityId) {
      dispatch(fetchCityDetails(cityId as string));
      loadOpenTripPlaces();
      loadWeatherData();
      checkFavoriteStatus();
    }

    return () => {
      dispatch(clearCityDetails());
    };
  }, [cityId, cityData, dispatch, user?.id]);

  // Reload weather data when city data changes
  useEffect(() => {
    if (localCityData?.name || currentCity?.name || basicCityInfo?.name) {
      loadWeatherData();
    } else {
      // If no city data is available, stop loading
      setWeatherLoading(false);
    }
  }, [localCityData, currentCity, basicCityInfo]);

  // Reload places when city coordinates are available
  useEffect(() => {
    if (basicCityInfo?.latitude && basicCityInfo?.longitude) {
      loadOpenTripPlaces();
    }
  }, [basicCityInfo?.latitude, basicCityInfo?.longitude]);

  const loadWeatherData = async () => {
    try {
      setWeatherLoading(true);
      
      // Get city name from multiple sources
      const cityName = localCityData?.name || currentCity?.name || basicCityInfo?.name;
      
      if (cityName) {
        // Try the weather service first
        try {
          const weather = await weatherService.getCityWeatherWithForecast(cityName);
          setWeatherData(weather);
        } catch {
          // Fallback: Use the direct API method
          try {
            const weather = await weatherService.getCityWeatherDirect(cityName);
            setWeatherData(weather);
          } catch (directError) {
            throw directError;
          }
        }
      } else {
        setWeatherData(null);
      }
    } catch (error) {
      console.error('Error loading weather data:', error);
      setWeatherData(null);
    } finally {
      setWeatherLoading(false);
    }
  };

  const loadOpenTripPlaces = async () => {
    // Get city coordinates from basicCityInfo first, then fallback to other sources
    const latitude = basicCityInfo?.latitude || 
                    localCityData?.latitude || 
                    parseFloat((currentCity as any)?.locationDetails?.coordinates?.split(',')[0]) || 
                    28.6139;
    const longitude = basicCityInfo?.longitude || 
                     localCityData?.longitude || 
                     parseFloat((currentCity as any)?.locationDetails?.coordinates?.split(',')[1]) || 
                     77.2090;
    
    // Validate coordinates
    const lat = parseFloat(latitude.toString());
    const lon = parseFloat(longitude.toString());
    
    try {
      dispatch(setPlacesLoading(true));
      dispatch(setPlacesError(null));
      
      console.log('🗺️ Loading places for coordinates:', { latitude, longitude });
      console.log('🗺️ Coordinate sources:', {
        basicCityInfo: basicCityInfo ? { lat: basicCityInfo.latitude, lon: basicCityInfo.longitude } : 'null',
        localCityData: localCityData ? { lat: localCityData.latitude, lon: localCityData.longitude } : 'null',
        currentCity: (currentCity as any)?.locationDetails?.coordinates || 'null'
      });
      
      if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        console.error('❌ Invalid coordinates:', { lat, lon });
        throw new Error(`Invalid coordinates provided: ${lat}, ${lon}`);
      }
      
      console.log('🗺️ Making API call with coordinates:', { lat, lon });
      
      const places = await openTripMapService.getPlacesByRadius(
        lat,
        lon,
        10000, // Increased radius to 10km
        20 // Increased limit to 20 places
      );
      
      console.log('🗺️ API returned places:', places?.length || 0);
      
      dispatch(setOpenTripPlaces(places || []));
    } catch (error: any) {
      console.error('❌ Error loading OpenTripMap places:', error);
      console.error('❌ Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      dispatch(setPlacesError(error.message || 'Failed to load places'));
      
      // Add some sample places for testing when API fails
      const samplePlaces = [
        {
          xid: 'sample1',
          name: 'City Center',
          dist: 0,
          rate: 4.5,
          osm: '',
          wikidata: '',
          kinds: 'tourist_attraction',
          point: { lat: lat, lon: lon }
        },
        {
          xid: 'sample2',
          name: 'Local Market',
          dist: 500,
          rate: 4.2,
          osm: '',
          wikidata: '',
          kinds: 'market',
          point: { lat: lat + 0.001, lon: lon + 0.001 }
        },
        {
          xid: 'sample3',
          name: 'Park Area',
          dist: 800,
          rate: 4.0,
          osm: '',
          wikidata: '',
          kinds: 'park',
          point: { lat: lat - 0.001, lon: lon + 0.002 }
        }
      ];
      
      console.log('🗺️ Using sample places for testing');
      dispatch(setOpenTripPlaces(samplePlaces));
    } finally {
      dispatch(setPlacesLoading(false));
    }
  };

  const checkFavoriteStatus = async () => {
    if (!user?.id || !cityId) return;
    
    try {
      const isInWishlist = await databaseService.checkWishlistItem(user.id, 'city', cityId as string);
      setIsFavorite(isInWishlist);
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const toggleFavorite = async () => {
    if (!user?.id || !cityId) {
      console.log('User not logged in or city ID missing');
      return;
    }

    try {
      setFavoriteLoading(true);
      
      const cityName = localCityData?.name || currentCity?.name || basicCityInfo?.name;
      const cityData = localCityData || currentCity || basicCityInfo;
      
      if (!cityName) {
        console.error('City name not available');
        return;
      }

      if (isFavorite) {
        // Remove from wishlist
        await databaseService.removeFromWishlist(user.id, 'city', cityId as string);
        setIsFavorite(false);
        console.log('City removed from wishlist');
      } else {
        // Add to wishlist
        await databaseService.addToWishlist(
          user.id, 
          'city', 
          cityId as string, 
          cityName, 
          cityData
        );
        setIsFavorite(true);
        console.log('City added to wishlist');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleRefresh = () => {
    if (cityId) {
      dispatch(fetchCityDetails(cityId as string));
    }
  };

  const shareCity = async () => {
    try {
      await Share.share({
        message: `Check out ${currentCity?.name}! ${currentCity?.description}`,
        title: `${currentCity?.name} - Travel Guide`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const openMap = () => {
    if ((currentCity as any)?.locationDetails?.coordinates) {
      const coords = (currentCity as any).locationDetails.coordinates;
      const url = Platform.OS === 'ios'
        ? `maps://?q=${coords}`
        : `geo:${coords}`;
      Linking.openURL(url);
    }
  };

  // Animations
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HERO_HEIGHT - HEADER_HEIGHT - 50, HERO_HEIGHT - HEADER_HEIGHT],
    outputRange: [0, 0, 1],
    extrapolate: 'clamp',
  });

  const heroImageTranslate = scrollY.interpolate({
    inputRange: [0, HERO_HEIGHT],
    outputRange: [0, -HERO_HEIGHT * 0.5],
    extrapolate: 'clamp',
  });

  const heroScale = scrollY.interpolate({
    inputRange: [-100, 0],
    outputRange: [1.2, 1],
    extrapolate: 'clamp',
  });

  // Render Functions
  const renderHeroSection = () => (
    <View style={styles.heroContainer}>
      <Animated.View style={[
        styles.heroImageContainer,
        { transform: [{ translateY: heroImageTranslate }, { scale: heroScale }] }
      ]}>
        <Image
          source={{
            uri: (currentCity as any)?.heroImages?.[0] ||
              'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&h=800&fit=crop&q=80'
          }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
          style={styles.heroGradient}
        />
      </Animated.View>

      {/* Hero Controls */}
      <View style={styles.heroControls}>
        <TouchableOpacity style={styles.heroButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.heroActions}>
          <TouchableOpacity
            style={[styles.heroButton, isFavorite && styles.favoriteActive]}
            onPress={toggleFavorite}
            disabled={favoriteLoading}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={24}
              color={isFavorite ? "#FF6B6B" : "white"}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.heroButton} onPress={shareCity}>
            <Ionicons name="share" size={24} color="white" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.heroButton} onPress={openMap}>
            <Ionicons name="location" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero Info */}
      <View style={styles.heroInfo}>
        <View style={styles.cityHeader}>
          <Text style={styles.cityName}>{localCityData?.name || currentCity?.name}</Text>
          {fromCache && (
            <View style={styles.cacheIndicator}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.cacheText}>Cached</Text>
            </View>
          )}
        </View>
        <Text style={styles.cityCountry}>{localCityData?.country || basicCityInfo?.country}</Text>
        <View style={styles.cityStats}>
          <View style={styles.statItem}>
            <Ionicons name="people" size={14} color="rgba(255,255,255,0.8)" />
            <Text style={styles.statText}>
              {localCityData?.population ?
                `${(localCityData.population / 1000000).toFixed(1)}M people` :
                basicCityInfo?.population ?
                `${(basicCityInfo.population / 1000000).toFixed(1)}M people` :
                'Population data'
              }
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="thermometer" size={14} color="rgba(255,255,255,0.8)" />
            <Text style={styles.statText}>
              {(currentCity as any)?.weatherInfo?.bestWeatherMonths?.[0] || 'Year-round'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderAnimatedHeader = () => (
    <Animated.View style={[styles.animatedHeader, { opacity: headerOpacity }]}>
      <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color={travelTheme.textPrimary} />
      </TouchableOpacity>
      <Text style={styles.headerTitle} numberOfLines={1}>
        {currentCity?.name}
      </Text>
      <TouchableOpacity style={styles.headerButton} onPress={shareCity}>
        <Ionicons name="share" size={24} color={travelTheme.textPrimary} />
      </TouchableOpacity>
    </Animated.View>
  );

  const renderOverviewCard = () => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>About {currentCity?.name}</Text>
      <Text style={styles.description}>{(currentCity as any)?.detailedDescription || 'Discover the beauty and culture of this amazing destination.'}</Text>

      {(currentCity as any)?.highlights && (currentCity as any).highlights.length > 0 && (
        <View style={styles.highlightsContainer}>
          <Text style={styles.sectionSubtitle}>Top Highlights</Text>
          <View style={styles.highlightsList}>
            {(currentCity as any).highlights.slice(0, 5).map((highlight: string, index: number) => (
              <View key={index} style={styles.highlightChip}>
                <Ionicons name="checkmark-circle" size={16} color={travelTheme.success} />
                <Text style={styles.highlightText}>{highlight}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );

  const renderWeatherCard = () => {
    const cityName = localCityData?.name || currentCity?.name || basicCityInfo?.name;
    
    return (
      <CityWeatherCard
        weatherData={weatherData}
        loading={weatherLoading}
        cityName={cityName}
        onPress={() => {
          // Optional: Navigate to full weather screen
          console.log('Weather card pressed');
        }}
      />
    );
  };



  const renderAttractionsCard = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Ionicons name="location" size={24} color={travelTheme.accent} />
          <Text style={styles.cardTitle}>Top Attractions</Text>
        </View>
        <TouchableOpacity>
          <Text style={styles.seeAllButton}>See All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.attractionsScroll}>
        {((currentCity as any)?.topAttractions || (currentCity as any)?.attractions || []).slice(0, 5).map((attraction: any, index: number) => (
          <TouchableOpacity key={index} style={styles.attractionCard}>
            <Image
              source={{ uri: (currentCity as any)?.heroImages?.[index % ((currentCity as any)?.heroImages?.length || 1)] || 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=300&fit=crop&q=80' }}
              style={styles.attractionImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.7)']}
              style={styles.attractionGradient}
            />
            <View style={styles.attractionInfo}>
              <View style={styles.attractionRating}>
                <Ionicons name="star" size={12} color="#FFD700" />
                <Text style={styles.ratingText}>{attraction.rating || '4.5'}</Text>
              </View>
              <Text style={styles.attractionName} numberOfLines={2}>
                {attraction.name}
              </Text>
              <Text style={styles.attractionCategory}>{attraction.category || 'Attraction'}</Text>
              <View style={styles.attractionMeta}>
                <Text style={styles.attractionTime}>{attraction.estimatedTime || '2-3 hours'}</Text>
                <Text style={styles.attractionFee}>{attraction.entryFee || 'Free'}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderOpenTripPlacesCard = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Ionicons name="map" size={24} color={travelTheme.accent} />
          <Text style={styles.cardTitle}>Nearby Places</Text>
        </View>
        <TouchableOpacity onPress={() => router.push(`/city/${cityId}/places`)}>
          <Text style={styles.seeAllButton}>See All</Text>
        </TouchableOpacity>
      </View>

      {placesLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={travelTheme.accent} />
          <Text style={styles.loadingText}>Loading places...</Text>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.attractionsScroll}>
          {openTripPlaces?.slice(0, 8).map((place: any, index: number) => (
            <TouchableOpacity 
              key={place.xid} 
              style={styles.attractionCard}
              onPress={() => router.push(`/place/${place.xid}`)}
            >
              <Image
                source={{ 
                  uri: place.image || `https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=300&fit=crop&q=80&${index}` 
                }}
                style={styles.attractionImage}
                resizeMode="cover"
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.7)']}
                style={styles.attractionGradient}
              />
              <View style={styles.attractionInfo}>
                <View style={styles.attractionRating}>
                  <Ionicons name="star" size={12} color="#FFD700" />
                  <Text style={styles.ratingText}>{place.rate}/5</Text>
                </View>
                <Text style={styles.attractionName} numberOfLines={2}>
                  {place.name}
                </Text>
                <Text style={styles.attractionCategory} numberOfLines={1}>
                  {place.kinds.split(',').slice(0, 2).join(', ').replace(/_/g, ' ')}
                </Text>
                <View style={styles.attractionMeta}>
                  <Text style={styles.attractionTime}>
                    {(place.dist / 1000).toFixed(1)}km away
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );

  const renderCuisineCard = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Ionicons name="restaurant" size={24} color={travelTheme.accent} />
          <Text style={styles.cardTitle}>Local Cuisine</Text>
        </View>
      </View>

      <View style={styles.cuisineGrid}>
        {((currentCity as any)?.localCuisine || []).slice(0, 4).map((dish: any, index: number) => (
          <View key={index} style={styles.cuisineCard}>
            <Image
              source={{ uri: (currentCity as any)?.heroImages?.[index % ((currentCity as any)?.heroImages?.length || 1)] || 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=300&fit=crop&q=80' }}
              style={styles.cuisineImage}
              resizeMode="cover"
            />
            <View style={styles.cuisineInfo}>
              <View style={styles.cuisineHeader}>
                <Text style={styles.cuisineName} numberOfLines={1}>{dish.name}</Text>
                {dish.mustTry && (
                  <View style={styles.mustTryBadge}>
                    <Text style={styles.mustTryText}>Must Try</Text>
                  </View>
                )}
              </View>
              <Text style={styles.cuisinePrice}>{dish.price}</Text>
              <Text style={styles.cuisineWhereToTry} numberOfLines={1}>{dish.whereToTry}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const renderScenicViewpointsCard = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Ionicons name="eye" size={24} color={travelTheme.accent} />
          <Text style={styles.cardTitle}>Scenic Viewpoints</Text>
        </View>
      </View>

      <View style={styles.viewpointsGrid}>
        {((currentCity as any)?.scenicViewpoints || []).slice(0, 4).map((viewpoint: any, index: number) => (
          <View key={index} style={styles.viewpointCard}>
            <Image
              source={{ uri: (currentCity as any)?.heroImages?.[index % ((currentCity as any)?.heroImages?.length || 1)] || 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=300&fit=crop&q=80' }}
              style={styles.viewpointImage}
              resizeMode="cover"
            />
            <View style={styles.viewpointInfo}>
              <Text style={styles.viewpointName} numberOfLines={1}>{viewpoint.name}</Text>
              <Text style={styles.viewpointLocation} numberOfLines={1}>{viewpoint.location}</Text>
              <Text style={styles.viewpointBestTime} numberOfLines={1}>{viewpoint.bestTimeToVisit}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );



  const renderImageGallery = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Ionicons name="images" size={24} color={travelTheme.accent} />
          <Text style={styles.cardTitle}>Photo Gallery</Text>
        </View>
      </View>

      <FlatList
        data={[...(currentCity as any)?.heroImages || [], ...(currentCity as any)?.imageUrls || []]}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={width * 0.8}
        decelerationRate="fast"
        renderItem={({ item, index }) => (
          <TouchableOpacity
            onPress={() => setSelectedImage(item)}
            style={styles.galleryImageContainer}
          >
            <Image
              source={{ uri: item }}
              style={styles.galleryImage}
              resizeMode="cover"
            />
          </TouchableOpacity>
        )}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / (width * 0.8));
          setActiveImageIndex(index);
        }}
      />

      <View style={styles.galleryIndicators}>
        {[...(currentCity as any)?.heroImages || [], ...(currentCity as any)?.imageUrls || []].map((_, index) => (
          <View
            key={index}
            style={[
              styles.indicator,
              index === activeImageIndex && styles.activeIndicator
            ]}
          />
        ))}
      </View>
    </View>
  );

  const renderTravelTipsCard = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Ionicons name="bulb" size={24} color={travelTheme.accent} />
          <Text style={styles.cardTitle}>Travel Tips</Text>
        </View>
      </View>

      <View style={styles.tipsContainer}>
        {((currentCity as any)?.travelTips?.planning || []).slice(0, 2).map((tip: string, index: number) => (
          <View key={`planning-${index}`} style={styles.tipItem}>
            <View style={styles.tipIcon}>
              <Ionicons name="calendar" size={16} color={travelTheme.success} />
            </View>
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
        {((currentCity as any)?.travelTips?.cultural || []).slice(0, 2).map((tip: string, index: number) => (
          <View key={`cultural-${index}`} style={styles.tipItem}>
            <View style={styles.tipIcon}>
              <Ionicons name="people" size={16} color={travelTheme.accent} />
            </View>
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
        {((currentCity as any)?.travelTips?.safety || []).slice(0, 1).map((tip: string, index: number) => (
          <View key={`safety-${index}`} style={styles.tipItem}>
            <View style={styles.tipIcon}>
              <Ionicons name="shield-checkmark" size={16} color={travelTheme.warning} />
            </View>
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.viewMoreButton}>
        <Text style={styles.viewMoreText}>View All Tips</Text>
        <Ionicons name="chevron-forward" size={16} color={travelTheme.primary} />
      </TouchableOpacity>
    </View>
  );

  const renderActionButtons = () => (
    <View style={styles.actionContainer}>
      <TouchableOpacity
        style={[styles.actionButton, styles.primaryAction]}
        onPress={() => router.push(`/city/${cityId}/places`)}
      >
        <Ionicons name="map" size={20} color="white" />
        <Text style={styles.actionButtonText}>Explore Places</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionButton, styles.secondaryAction]}
        onPress={() => setShowMapView(!showMapView)}
      >
        <Ionicons name="location" size={20} color={travelTheme.primary} />
        <Text style={[styles.actionButtonText, { color: travelTheme.primary }]}>
          {showMapView ? 'Hide Map' : 'Show Map'}
        </Text>
      </TouchableOpacity>


      <TouchableOpacity
        style={[styles.actionButton, styles.secondaryAction]}
        onPress={() => {
          const cityName = localCityData?.name || currentCity?.name || basicCityInfo?.name;
          if (cityName) {
            router.push({
              pathname: '/create-trip',
              params: { destination: cityName }
            });
          }
        }}
      >
        <Ionicons name="calendar" size={20} color={travelTheme.primary} />
        <Text style={[styles.actionButtonText, { color: travelTheme.primary }]}>Plan Trip</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return <CityDetailsSkeleton />;
  }

  if (error) {
    return (
      <View style={styles.container}>
        <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color={travelTheme.error} />
          <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!currentCity || !basicCityInfo) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="location-outline" size={64} color={travelTheme.textMuted} />
          <Text style={styles.errorTitle}>City not found</Text>
          <Text style={styles.errorText}>We couldn&apos;t find information about this destination.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      {renderAnimatedHeader()}

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {renderHeroSection()}

        <View style={styles.content}>
          {renderOverviewCard()}
          {renderWeatherCard()}
          {renderAttractionsCard()}
          {renderOpenTripPlacesCard()}
          {renderCuisineCard()}
          {renderScenicViewpointsCard()}
          {renderImageGallery()}
          {renderTravelTipsCard()}
          {renderActionButtons()}
          
          {/* Interactive Map View */}
          {showMapView && (
            <View style={styles.mapSection}>
              <Text style={[styles.sectionTitle, { color: travelTheme.textPrimary }]}>
                City Map & Places
              </Text>
              
              {placesLoading ? (
                <View style={styles.mapLoadingContainer}>
                  <ActivityIndicator size="large" color={travelTheme.accent} />
                  <Text style={styles.mapLoadingText}>Loading map and places...</Text>
                </View>
              ) : (
                (() => {
                  const mapLatitude = basicCityInfo?.latitude || 
                                    localCityData?.latitude || 
                                    parseFloat((currentCity as any)?.locationDetails?.coordinates?.split(',')[0]) || 
                                    28.6139;
                  const mapLongitude = basicCityInfo?.longitude || 
                                     localCityData?.longitude || 
                                     parseFloat((currentCity as any)?.locationDetails?.coordinates?.split(',')[1]) || 
                                     77.2090;
                  
                  console.log('🗺️ Map coordinates:', { mapLatitude, mapLongitude });
                  console.log('🗺️ Places count:', openTripPlaces?.length || 0);
                  console.log('🗺️ City name:', localCityData?.name || currentCity?.name || basicCityInfo?.name);
                  
                  return (
                    <View style={styles.mapWrapper}>
                      <PlacesMap
                        places={openTripPlaces?.map(place => ({
                          id: place.xid,
                          name: place.name,
                          latitude: place.point.lat,
                          longitude: place.point.lon,
                          category: place.kinds,
                          rating: place.rate,
                          distance: place.dist,
                        })) || []}
                        initialRegion={{
                          latitude: mapLatitude,
                          longitude: mapLongitude,
                          latitudeDelta: 0.05,
                          longitudeDelta: 0.05,
                        }}
                        onPlacePress={(place) => router.push(`/place/${place.id}`)}
                        height={350}
                        showControls={true}
                        showCityMarker={true}
                        cityName={localCityData?.name || currentCity?.name || basicCityInfo?.name}
                      />
                      
                      {/* Popular Places Info */}
                      {openTripPlaces && openTripPlaces.length > 0 ? (
                        <View style={styles.placesInfoContainer}>
                          <Text style={styles.placesInfoTitle}>
                            Found {openTripPlaces.length} places nearby
                          </Text>
                          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.placesInfoScroll}>
                            {openTripPlaces.slice(0, 5).map((place, index) => (
                              <View key={place.xid} style={styles.placeInfoCard}>
                                <Text style={styles.placeInfoName} numberOfLines={1}>
                                  {place.name}
                                </Text>
                                <Text style={styles.placeInfoCoords}>
                                  {place.point.lat.toFixed(4)}, {place.point.lon.toFixed(4)}
                                </Text>
                                <Text style={styles.placeInfoDistance}>
                                  {(place.dist / 1000).toFixed(1)}km away
                                </Text>
                              </View>
                            ))}
                          </ScrollView>
                        </View>
                      ) : (
                        <View style={styles.placesInfoContainer}>
                          <Text style={styles.placesInfoTitle}>
                            No places found nearby
                          </Text>
                          <Text style={styles.noPlacesMessage}>
                            The map is centered on {localCityData?.name || currentCity?.name || basicCityInfo?.name}. 
                            Try exploring the city center or check back later for more places.
                          </Text>
                        </View>
                      )}
                    </View>
                  );
                })()
              )}
              
              {/* Debug info - remove this in production */}
              {__DEV__ && (
                <View style={[styles.debugContainer, { backgroundColor: travelTheme.background }]}>
                  <Text style={[styles.debugTitle, { color: travelTheme.textPrimary }]}>Debug Info</Text>
                  <Text style={[styles.debugText, { color: travelTheme.textSecondary }]}>
                    City ID: {cityId}
                  </Text>
                  <Text style={[styles.debugText, { color: travelTheme.textSecondary }]}>
                    Basic Info: {basicCityInfo ? `${basicCityInfo.name}, ${basicCityInfo.country}` : 'null'}
                  </Text>
                  <Text style={[styles.debugText, { color: travelTheme.textSecondary }]}>
                    Coordinates: {basicCityInfo?.latitude}, {basicCityInfo?.longitude}
                  </Text>
                  <Text style={[styles.debugText, { color: travelTheme.textSecondary }]}>
                    Places: {openTripPlaces?.length || 0}
                  </Text>
                  <Text style={[styles.debugText, { color: travelTheme.textSecondary }]}>
                    Loading: {placesLoading ? 'Yes' : 'No'}
                  </Text>
                </View>
              )}

              {/* Show message when no places are found */}
              {!placesLoading && openTripPlaces && openTripPlaces.length === 0 && (
                <View style={styles.noPlacesContainer}>
                  <Ionicons name="location-outline" size={48} color={travelTheme.textMuted} />
                  <Text style={styles.noPlacesTitle}>No places found nearby</Text>
                  <Text style={styles.noPlacesText}>
                    We couldn't find any attractions or places near this location. 
                    Try exploring the city center or check back later.
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Image Modal */}
      <Modal
        visible={!!selectedImage}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedImage(null)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.modalBackground}
            onPress={() => setSelectedImage(null)}
          />
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setSelectedImage(null)}
            >
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
            {selectedImage && (
              <Image
                source={{ uri: selectedImage }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: travelTheme.background,
  },
  scrollView: {
    flex: 1,
  },

  // Animated Header
  animatedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: HEADER_HEIGHT + 40,
    backgroundColor: travelTheme.surface,
    zIndex: 1000,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingBottom: 12,
    paddingHorizontal: 20,
    paddingTop: 40,
    elevation: 4,
    shadowColor: travelTheme.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: travelTheme.textPrimary,
    textAlign: 'center',
    marginHorizontal: 8,
  },

  // Hero Section
  heroContainer: {
    height: HERO_HEIGHT,
    position: 'relative',
  },
  heroImageContainer: {
    width: '100%',
    height: '100%',
    position: 'absolute',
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
    height: 200,
  },
  heroControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  heroButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  heroActions: {
    flexDirection: 'row',
    gap: 12,
  },
  heroInfo: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
  },
  cityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cityName: {
    fontSize: 32,
    fontWeight: '700',
    color: 'white',
    flex: 1,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  cacheIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 12,
  },
  cacheText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
    marginLeft: 4,
  },
  cityCountry: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 12,
    fontWeight: '500',
  },
  cityStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginLeft: 6,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 16,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginHorizontal: 16,
  },

  // Content
  content: {
    padding: 20,
    paddingTop: 0,
  },

  // Cards
  card: {
    backgroundColor: travelTheme.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: travelTheme.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: travelTheme.textPrimary,
    marginLeft: 8,
  },
  seeAllButton: {
    fontSize: 14,
    fontWeight: '600',
    color: travelTheme.primary,
  },

  // Overview Card
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: travelTheme.textSecondary,
    marginBottom: 20,
  },
  highlightsContainer: {
    marginTop: 4,
  },
  sectionSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: travelTheme.textPrimary,
    marginBottom: 12,
  },
  highlightsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${travelTheme.success}15`,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  highlightText: {
    fontSize: 14,
    color: travelTheme.success,
    fontWeight: '500',
    marginLeft: 6,
  },

  // Weather Card
  bestTimeContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  bestTimeCard: {
    backgroundColor: `${travelTheme.primary}15`,
    borderRadius: 12,
    padding: 16,
    marginRight: 16,
    minWidth: 120,
    alignItems: 'center',
  },
  bestTimeSeason: {
    fontSize: 16,
    fontWeight: '700',
    color: travelTheme.primary,
    marginBottom: 4,
  },
  bestTimeMonths: {
    fontSize: 12,
    color: travelTheme.textSecondary,
    marginBottom: 8,
  },
  bestTimeTemp: {
    fontSize: 14,
    fontWeight: '600',
    color: travelTheme.textPrimary,
  },
  bestTimeDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  bestTimeDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: travelTheme.textSecondary,
  },
  seasonsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  seasonCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: travelTheme.background,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  seasonName: {
    fontSize: 14,
    fontWeight: '600',
    color: travelTheme.textPrimary,
    marginBottom: 4,
  },
  seasonTemp: {
    fontSize: 12,
    fontWeight: '500',
    color: travelTheme.accent,
    marginBottom: 4,
  },
  seasonDesc: {
    fontSize: 11,
    color: travelTheme.textMuted,
    textAlign: 'center',
    lineHeight: 14,
  },

  // Budget Card
  budgetLevels: {
    gap: 12,
    marginBottom: 20,
  },
  budgetLevel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: travelTheme.background,
    borderRadius: 12,
    padding: 16,
  },
  budgetIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  budgetInfo: {
    flex: 1,
  },
  budgetLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: travelTheme.textSecondary,
    marginBottom: 2,
  },
  budgetAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: travelTheme.textPrimary,
  },
  budgetBreakdown: {
    borderTopWidth: 1,
    borderTopColor: travelTheme.border,
    paddingTop: 16,
    gap: 12,
  },
  budgetItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetItemInfo: {
    marginLeft: 12,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetItemLabel: {
    fontSize: 14,
    color: travelTheme.textSecondary,
  },
  budgetItemValue: {
    fontSize: 14,
    fontWeight: '600',
    color: travelTheme.textPrimary,
  },

  // Attractions Card
  attractionsScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  attractionCard: {
    width: 200,
    height: 280,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 12,
    position: 'relative',
  },
  attractionImage: {
    width: '100%',
    height: '100%',
  },
  attractionGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  attractionInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  attractionRating: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
    marginLeft: 4,
  },
  attractionName: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    marginBottom: 2,
  },
  attractionCategory: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
  },
  attractionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  attractionTime: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
  },
  attractionFee: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
  },

  // Cuisine Card
  cuisineGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  cuisineCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: travelTheme.background,
    borderRadius: 12,
    overflow: 'hidden',
  },
  cuisineImage: {
    width: '100%',
    height: 80,
  },
  cuisineInfo: {
    padding: 8,
  },
  cuisineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cuisineName: {
    fontSize: 14,
    fontWeight: '600',
    color: travelTheme.textPrimary,
    flex: 1,
  },
  mustTryBadge: {
    backgroundColor: travelTheme.accent,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  mustTryText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
  },
  cuisinePrice: {
    fontSize: 12,
    color: travelTheme.textSecondary,
    fontWeight: '500',
  },
  cuisineWhereToTry: {
    fontSize: 10,
    color: travelTheme.textMuted,
    fontWeight: '400',
    marginTop: 2,
  },

  // Scenic Viewpoints
  viewpointsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  viewpointCard: {
    width: (width - 64) / 2,
    backgroundColor: travelTheme.surface,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: travelTheme.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  viewpointImage: {
    width: '100%',
    height: 100,
  },
  viewpointInfo: {
    padding: 12,
  },
  viewpointName: {
    fontSize: 14,
    fontWeight: '600',
    color: travelTheme.textPrimary,
    marginBottom: 4,
  },
  viewpointLocation: {
    fontSize: 12,
    color: travelTheme.textSecondary,
    marginBottom: 2,
  },
  viewpointBestTime: {
    fontSize: 11,
    color: travelTheme.textMuted,
  },

  // Hotels
  hotelsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  hotelCard: {
    width: (width - 64) / 2,
    backgroundColor: travelTheme.surface,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: travelTheme.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  hotelImage: {
    width: '100%',
    height: 100,
  },
  hotelInfo: {
    padding: 12,
  },
  hotelName: {
    fontSize: 14,
    fontWeight: '600',
    color: travelTheme.textPrimary,
    marginBottom: 4,
  },
  hotelCategory: {
    fontSize: 12,
    color: travelTheme.accent,
    fontWeight: '500',
    marginBottom: 2,
  },
  hotelPrice: {
    fontSize: 12,
    color: travelTheme.textSecondary,
    fontWeight: '500',
    marginBottom: 2,
  },
  hotelLocation: {
    fontSize: 11,
    color: travelTheme.textMuted,
  },

  // Image Gallery
  galleryImageContainer: {
    width: width * 0.8,
    height: 200,
    marginRight: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
  galleryIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    gap: 6,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: travelTheme.border,
  },
  activeIndicator: {
    backgroundColor: travelTheme.primary,
  },

  // Travel Tips Card
  tipsContainer: {
    gap: 12,
    marginBottom: 16,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tipIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: `${travelTheme.success}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: travelTheme.textSecondary,
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: travelTheme.border,
  },
  viewMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: travelTheme.primary,
    marginRight: 4,
  },

  // Action Buttons
  actionContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 40,
  },
  mapSection: {
    marginBottom: 40,
  },
  mapWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: travelTheme.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  placesInfoContainer: {
    backgroundColor: travelTheme.surface,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: travelTheme.border,
  },
  placesInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: travelTheme.textPrimary,
    marginBottom: 12,
  },
  placesInfoScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  placeInfoCard: {
    backgroundColor: travelTheme.background,
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
    minWidth: 140,
    borderWidth: 1,
    borderColor: travelTheme.border,
  },
  placeInfoName: {
    fontSize: 14,
    fontWeight: '600',
    color: travelTheme.textPrimary,
    marginBottom: 4,
  },
  placeInfoCoords: {
    fontSize: 11,
    color: travelTheme.textMuted,
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  placeInfoDistance: {
    fontSize: 12,
    color: travelTheme.accent,
    fontWeight: '500',
  },
  noPlacesMessage: {
    fontSize: 14,
    color: travelTheme.textSecondary,
    lineHeight: 20,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: travelTheme.textPrimary,
    marginBottom: 16,
  },
  mapLoadingContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: travelTheme.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: travelTheme.border,
  },
  mapLoadingText: {
    fontSize: 16,
    color: travelTheme.textSecondary,
    marginTop: 12,
    textAlign: 'center',
  },
  noPlacesContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: travelTheme.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: travelTheme.border,
    padding: 20,
  },
  noPlacesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: travelTheme.textPrimary,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  noPlacesText: {
    fontSize: 14,
    color: travelTheme.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  debugContainer: {
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#FF6B6B',
    borderStyle: 'dashed',
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#FF6B6B',
  },
  debugText: {
    fontSize: 12,
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    elevation: 1,
    shadowColor: travelTheme.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  primaryAction: {
    backgroundColor: travelTheme.primary,
  },
  secondaryAction: {
    backgroundColor: travelTheme.surface,
    borderWidth: 1.5,
    borderColor: travelTheme.primary,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginLeft: 8,
  },

  // Error States
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: travelTheme.textPrimary,
    marginTop: 20,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: travelTheme.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  retryButton: {
    backgroundColor: travelTheme.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },

  // Loading States
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: travelTheme.textSecondary,
    marginTop: 8,
  },

  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    width: width * 0.9,
    height: height * 0.8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseButton: {
    position: 'absolute',
    top: -50,
    right: 10,
    zIndex: 1,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
});
