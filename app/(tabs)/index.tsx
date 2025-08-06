import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { CustomHeader } from '../../components/CustomHeader';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useTheme } from '../../hooks/useThemeColor';
import { weatherService } from '../../services/weatherService';
import { addToRecentSearches } from '../../store/slices/uiSlice';
import { setCurrentWeather, setError, setLoading } from '../../store/slices/weatherSlice';

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const theme = useTheme();

  // Add null checks for Redux state
  let user, currentWeather, isLoading, recentSearches;

  try {
    const userState = useAppSelector((state: any) => state?.user);
    const weatherState = useAppSelector((state: any) => state?.weather);
    const uiState = useAppSelector((state: any) => state?.ui);

    user = userState?.user;
    currentWeather = weatherState?.currentWeather;
    isLoading = weatherState?.isLoading || false;
    recentSearches = uiState?.recentSearches || [];
  } catch (error) {
    console.error('Error accessing Redux state in HomeScreen:', error);
    user = null;
    currentWeather = null;
    isLoading = false;
    recentSearches = [];
  }

  useEffect(() => {
    getCurrentLocationWeather();
  }, []);

  const getCurrentLocationWeather = async () => {
    try {
      dispatch(setLoading(true));

      // Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        dispatch(setError('Location permission denied'));
        return;
      }

      // Get current location
      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // Fetch weather data
      const weatherData = await weatherService.getCurrentWeather(latitude, longitude);
      dispatch(setCurrentWeather(weatherData));
    } catch (error) {
      console.error('Error fetching weather:', error);
      try {
        dispatch(setError('Failed to fetch weather data'));
      } catch (dispatchError) {
        console.error('Error dispatching weather error:', dispatchError);
      }
    } finally {
      try {
        dispatch(setLoading(false));
      } catch (dispatchError) {
        console.error('Error dispatching loading state:', dispatchError);
      }
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await getCurrentLocationWeather();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const handleSearchPress = () => {
    router.push('/search' as any);
  };

  const handleRecentSearch = (query: string) => {
    try {
      dispatch(addToRecentSearches(query));
      // Navigate to search with query
      router.push(`/search?q=${encodeURIComponent(query)}` as any);
    } catch (error) {
      console.error('Error handling recent search:', error);
    }
  };

  // Show loading if Redux state is not ready
  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.text }]}>Loading...</Text>
        </View>
      </View>
    );
  }

  const renderWeatherCard = () => {
    if (!currentWeather) return null;

    const { current, location } = currentWeather;
    const isDay = current.is_day === 1;

    return (
      <View style={[styles.weatherCard, { backgroundColor: theme.card }]}>
        <View style={styles.weatherHeader}>
          <View>
            <Text style={[styles.locationText, { color: theme.text }]}>
              {location.name}, {location.country}
            </Text>
            <Text style={[styles.weatherText, { color: theme.textSecondary }]}>
              {current.condition.text}
            </Text>
          </View>
          <View style={styles.temperatureContainer}>
            <Text style={[styles.temperature, { color: theme.text }]}>
              {Math.round(current.temp_c)}°
            </Text>
            <Text style={[styles.feelsLike, { color: theme.textSecondary }]}>
              Feels like {Math.round(current.feelslike_c)}°
            </Text>
          </View>
        </View>

        <View style={styles.weatherDetails}>
          <View style={styles.weatherDetail}>
            <Ionicons name="water" size={16} color={theme.textSecondary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              {current.humidity}%
            </Text>
          </View>
          <View style={styles.weatherDetail}>
            <Ionicons name="speedometer" size={16} color={theme.textSecondary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              {current.wind_kph} km/h
            </Text>
          </View>
          <View style={styles.weatherDetail}>
            <Ionicons name="eye" size={16} color={theme.textSecondary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              {current.vis_km} km
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderQuickActions = () => (
    <View style={styles.quickActions}>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: theme.primary }]}
        onPress={handleSearchPress}
      >
        <Ionicons name="search" size={24} color={theme.card} />
        <Text style={[styles.actionText, { color: theme.card }]}>Search Cities</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: theme.secondary }]}
        onPress={() => router.push('/wishlist' as any)}
      >
        <Ionicons name="heart" size={24} color={theme.card} />
        <Text style={[styles.actionText, { color: theme.card }]}>My Wishlist</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: theme.accent }]}
        onPress={() => router.push('/trips' as any)}
      >
        <Ionicons name="map" size={24} color={theme.card} />
        <Text style={[styles.actionText, { color: theme.card }]}>My Trips</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRecentSearches = () => {
    if (recentSearches.length === 0) return null;

    return (
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Searches</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {recentSearches.map((query: string, index: number) => (
            <TouchableOpacity
              key={index}
              style={[styles.recentSearchChip, { backgroundColor: theme.surface }]}
              onPress={() => handleRecentSearch(query)}
            >
              <Text style={[styles.recentSearchText, { color: theme.text }]}>{query}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <CustomHeader title="Home" />
      <ScrollView
        style={{ flex: 1 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: theme.text }]}>
            {getGreeting()}, {user?.name || 'Traveler'}! 👋
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Ready to explore the world?
          </Text>
        </View>

        {renderWeatherCard()}
        {renderQuickActions()}
        {renderRecentSearches()}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Popular Destinations</Text>
          <View style={styles.popularDestinations}>
            {['Paris', 'Tokyo', 'New York', 'London', 'Rome', 'Barcelona'].map((city) => (
              <TouchableOpacity
                key={city}
                style={[styles.destinationCard, { backgroundColor: theme.card }]}
                onPress={() => handleRecentSearch(city)}
              >
                <Text style={[styles.destinationText, { color: theme.text }]}>{city}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // paddingTop: 20,
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
  },
  weatherCard: {
    margin: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  weatherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  locationText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  weatherText: {
    fontSize: 14,
  },
  temperatureContainer: {
    alignItems: 'flex-end',
  },
  temperature: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  feelsLike: {
    fontSize: 12,
  },
  weatherDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  weatherDetail: {
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  recentSearchChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  recentSearchText: {
    fontSize: 14,
  },
  popularDestinations: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  destinationCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  destinationText: {
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
  },
});
