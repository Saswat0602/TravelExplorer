import { Ionicons } from '@expo/vector-icons';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { CityWeatherCardProps } from '../types/weather.types';
import { BORDER_RADIUS, SPACING } from '../utils/designSystem';

const { width } = Dimensions.get('window');

export function CityWeatherCard({ 
  weatherData, 
  loading = false, 
  onPress,
  cityName 
}: CityWeatherCardProps) {
  const theme = useTheme();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (loading) {
      setIsRefreshing(true);
    } else {
      setIsRefreshing(false);
    }
  }, [loading]);

  if (loading || isRefreshing) {
    return <CityWeatherSkeleton />;
  }

  if (!weatherData?.current) {
    return (
      <TouchableOpacity 
        style={[styles.container, { backgroundColor: theme.card }]}
        onPress={onPress}
        activeOpacity={0.9}
      >
        <View style={styles.errorState}>
          <Ionicons name="cloud-offline-outline" size={40} color={theme.textSecondary} />
          <Text style={[styles.errorText, { color: theme.textSecondary }]}>
            Weather unavailable
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  const { current, forecast } = weatherData;
  const forecastDays = forecast?.forecastday?.slice(0, 4) || [];

  const getWeatherIcon = (condition: string) => {
    const conditionLower = condition?.toLowerCase() || '';
    if (conditionLower.includes('sun') || conditionLower.includes('clear')) return 'sunny';
    if (conditionLower.includes('cloud')) return 'cloudy';
    if (conditionLower.includes('rain')) return 'rainy';
    if (conditionLower.includes('snow')) return 'snow';
    if (conditionLower.includes('storm')) return 'thunderstorm';
    return 'partly-sunny';
  };

  const getWeatherGradient = (condition: string, temp: number) => {
    const conditionLower = condition?.toLowerCase() || '';
    
    // Sunny/Clear conditions
    if (conditionLower.includes('sun') || conditionLower.includes('clear')) {
      if (temp > 30) return ['#FF6B35', '#F7931E']; // Very hot - orange to amber
      if (temp > 20) return ['#FFD93D', '#FF6B35']; // Warm - yellow to orange
      return ['#74C0FC', '#339AF0']; // Cool sunny - light blue
    }
    
    // Cloudy conditions
    if (conditionLower.includes('cloud')) {
      if (conditionLower.includes('partly')) {
        return ['#4DABF7', '#228BE6']; // Partly cloudy - nice blue
      }
      return ['#91A7FF', '#748FFC']; // Overcast - purple-blue
    }
    
    // Rain conditions
    if (conditionLower.includes('rain') || conditionLower.includes('drizzle')) {
      return ['#4C6EF5', '#364FC7']; // Rain - deep blue
    }
    
    // Snow conditions
    if (conditionLower.includes('snow') || conditionLower.includes('blizzard')) {
      return ['#91A7FF', '#748FFC']; // Snow - light purple
    }
    
    // Storm/Thunder
    if (conditionLower.includes('storm') || conditionLower.includes('thunder')) {
      return ['#5C7CFA', '#3B5BDB']; // Storm - electric blue
    }
    
    // Fog/Mist
    if (conditionLower.includes('fog') || conditionLower.includes('mist')) {
      return ['#8CE99A', '#51CF66']; // Fog - soft green
    }
    
    // Night time
    if (conditionLower.includes('night')) {
      return ['#5C7CFA', '#364FC7']; // Night - deep blue
    }
    
    // Default - beautiful teal
    return ['#20C997', '#12B886'];
  };

  const getDayName = (dateString: string, index: number) => {
    if (index === 0) return 'Now';
    if (index === 1) return 'Tomorrow';
    const date = new Date(dateString);
    return date.toLocaleDateString('en', { weekday: 'short' });
  };

  return (
    <View style={styles.container}>
      {/* Main Weather Card */}
      <ExpoLinearGradient
        colors={getWeatherGradient(current.condition.text, current.temp_c)}
        style={styles.weatherCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity 
          style={styles.cardContent}
          onPress={onPress}
          activeOpacity={0.9}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.locationInfo}>
              <Ionicons name="location" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.cityName}>{cityName || 'Current Location'}</Text>
            </View>
            <TouchableOpacity style={styles.moreButton}>
              <Ionicons name="ellipsis-horizontal" size={20} color="rgba(255,255,255,0.8)" />
            </TouchableOpacity>
          </View>

          {/* Main Weather Info */}
          <View style={styles.mainWeather}>
            <View style={styles.tempSection}>
              <Text style={styles.temperature}>
                {Math.round(current.temp_c)}°
              </Text>
              <Text style={styles.condition}>
                {current.condition.text}
              </Text>
            </View>
            
            <View style={styles.iconSection}>
              <Ionicons 
                name={getWeatherIcon(current.condition.text)} 
                size={72} 
                color="rgba(255,255,255,0.9)" 
              />
            </View>
          </View>

          {/* Weather Details */}
          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Ionicons name="thermometer" size={16} color="rgba(255,255,255,0.7)" />
              <Text style={styles.detailLabel}>Feels like</Text>
              <Text style={styles.detailValue}>{Math.round(current.feelslike_c)}°</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="water" size={16} color="rgba(255,255,255,0.7)" />
              <Text style={styles.detailLabel}>Humidity</Text>
              <Text style={styles.detailValue}>{current.humidity}%</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="eye" size={16} color="rgba(255,255,255,0.7)" />
              <Text style={styles.detailLabel}>Visibility</Text>
              <Text style={styles.detailValue}>{current.vis_km}km</Text>
            </View>
          </View>
        </TouchableOpacity>
      </ExpoLinearGradient>

      {/* Integrated Forecast */}
      {forecastDays.length > 1 && (
        <View style={[styles.forecastCard, { backgroundColor: theme.card }]}>
          <View style={styles.forecastHeader}>
            <Text style={[styles.forecastTitle, { color: theme.text }]}>
              Next 3 Days
            </Text>
            <TouchableOpacity>
              <Text style={[styles.seeMoreText, { color: theme.primary }]}>
                See more
              </Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.forecastList}>
            {forecastDays.slice(1, 4).map((day: any, index: number) => (
              <View key={day.date} style={styles.forecastRow}>
                <View style={styles.forecastLeft}>
                  <Text style={[styles.forecastDayName, { color: theme.text }]}>
                    {getDayName(day.date, index + 1)}
                  </Text>
                  <Text style={[styles.forecastDate, { color: theme.textSecondary }]}>
                    {new Date(day.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                  </Text>
                </View>
                
                <View style={styles.forecastCenter}>
                  <Ionicons 
                    name={getWeatherIcon(day.day.condition.text)} 
                    size={20} 
                    color={theme.primary} 
                  />
                  <Text style={[styles.forecastCondition, { color: theme.textSecondary }]}>
                    {day.day.condition.text.length > 12 
                      ? day.day.condition.text.substring(0, 12) + '...'
                      : day.day.condition.text
                    }
                  </Text>
                </View>
                
                <View style={styles.forecastRight}>
                  <View style={styles.tempRange}>
                    <Text style={[styles.forecastHigh, { color: theme.text }]}>
                      {Math.round(day.day.maxtemp_c)}°
                    </Text>
                    <Text style={[styles.forecastLow, { color: theme.textSecondary }]}>
                      {Math.round(day.day.mintemp_c)}°
                    </Text>
                  </View>
                  {day.day.daily_chance_of_rain > 0 && (
                    <View style={styles.rainInfo}>
                      <Ionicons name="water" size={12} color={theme.primary} />
                      <Text style={[styles.rainPercent, { color: theme.textSecondary }]}>
                        {day.day.daily_chance_of_rain}%
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

function CityWeatherSkeleton() {
  const theme = useTheme();
  
  return (
    <View style={styles.container}>
      {/* Main Card Skeleton */}
      <ExpoLinearGradient
        colors={['#20C997', '#12B886']}
        style={styles.weatherCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.cardContent}>
          {/* Header Skeleton */}
          <View style={styles.skeletonHeader}>
            <View style={[styles.skeletonLocation, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
            <View style={[styles.skeletonMore, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
          </View>

          {/* Main Weather Skeleton */}
          <View style={styles.skeletonMainWeather}>
            <View style={styles.tempSection}>
              <View style={[styles.skeletonTemp, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
              <View style={[styles.skeletonCondition, { backgroundColor: 'rgba(255,255,255,0.2)' }]} />
            </View>
            <View style={[styles.skeletonIcon, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
          </View>

          {/* Details Skeleton */}
          <View style={styles.skeletonDetails}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={styles.skeletonDetail}>
                <View style={[styles.skeletonDetailIcon, { backgroundColor: 'rgba(255,255,255,0.4)' }]} />
                <View style={[styles.skeletonDetailLabel, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
                <View style={[styles.skeletonDetailValue, { backgroundColor: 'rgba(255,255,255,0.4)' }]} />
              </View>
            ))}
          </View>
        </View>
      </ExpoLinearGradient>

      {/* Forecast Card Skeleton */}
      <View style={[styles.forecastCard, { backgroundColor: theme.card }]}>
        <View style={styles.forecastHeader}>
          <View style={[styles.skeletonTitle, { backgroundColor: theme.textSecondary + '20' }]} />
          <View style={[styles.skeletonSeeMore, { backgroundColor: theme.textSecondary + '20' }]} />
        </View>
        <View style={styles.forecastList}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.forecastRow}>
              <View style={styles.forecastLeft}>
                <View style={[styles.skeletonDayName, { backgroundColor: theme.textSecondary + '20' }]} />
                <View style={[styles.skeletonDate, { backgroundColor: theme.textSecondary + '20' }]} />
              </View>
              <View style={styles.forecastCenter}>
                <View style={[styles.skeletonIcon, { backgroundColor: theme.textSecondary + '20' }]} />
                <View style={[styles.skeletonCondition, { backgroundColor: theme.textSecondary + '20' }]} />
              </View>
              <View style={styles.forecastRight}>
                <View style={styles.tempRange}>
                  <View style={[styles.skeletonHighTemp, { backgroundColor: theme.textSecondary + '20' }]} />
                  <View style={[styles.skeletonLowTemp, { backgroundColor: theme.textSecondary + '20' }]} />
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.sm,
  },
  
  // Main Weather Card
  weatherCard: {
    borderRadius: BORDER_RADIUS.xl,
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  cardContent: {
    padding: SPACING.lg,
  },
  
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  cityName: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    fontWeight: '500',
  },
  moreButton: {
    padding: SPACING.xs,
  },
  
  // Main Weather
  mainWeather: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  tempSection: {
    flex: 1,
  },
  temperature: {
    color: 'white',
    fontSize: 64,
    fontWeight: '100',
    lineHeight: 72,
    letterSpacing: -2,
  },
  condition: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 18,
    fontWeight: '500',
    marginTop: SPACING.xs,
  },
  iconSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Details Row
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  detailItem: {
    alignItems: 'center',
    flex: 1,
    gap: SPACING.xs,
  },
  detailLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '500',
  },
  detailValue: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  
  // Forecast Card
  forecastCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  forecastHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  forecastTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  seeMoreText: {
    fontSize: 14,
    fontWeight: '600',
  },
  forecastList: {
    gap: SPACING.md,
  },
  forecastRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  forecastLeft: {
    flex: 1,
  },
  forecastDayName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  forecastDate: {
    fontSize: 12,
    fontWeight: '500',
  },
  forecastCenter: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  forecastCondition: {
    fontSize: 12,
    fontWeight: '500',
  },
  forecastRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  tempRange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: 2,
  },
  forecastHigh: {
    fontSize: 16,
    fontWeight: '700',
  },
  forecastLow: {
    fontSize: 14,
    fontWeight: '500',
  },
  rainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  rainPercent: {
    fontSize: 10,
    fontWeight: '500',
  },
  
  // Error State
  errorState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  errorText: {
    fontSize: 16,
    marginTop: SPACING.sm,
    fontWeight: '500',
  },
  
  // Skeleton styles
  skeletonContainer: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginVertical: SPACING.sm,
  },
  skeletonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  skeletonLocation: {
    width: 120,
    height: 16,
    borderRadius: 8,
  },
  skeletonMore: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  skeletonMainWeather: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  skeletonTemp: {
    width: 120,
    height: 64,
    borderRadius: 12,
    marginBottom: SPACING.xs,
  },
  skeletonCondition: {
    width: 100,
    height: 18,
    borderRadius: 8,
  },
  skeletonIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  skeletonDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  skeletonDetail: {
    alignItems: 'center',
    flex: 1,
  },
  skeletonDetailIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginBottom: SPACING.xs,
  },
  skeletonDetailLabel: {
    width: 50,
    height: 12,
    borderRadius: 6,
    marginBottom: SPACING.xs,
  },
  skeletonDetailValue: {
    width: 30,
    height: 14,
    borderRadius: 7,
  },
  skeletonForecast: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  skeletonForecastItem: {
    width: 80,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
  },
  skeletonForecastDay: {
    width: 40,
    height: 12,
    borderRadius: 6,
    marginBottom: SPACING.xs,
  },
  skeletonForecastIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginVertical: SPACING.sm,
  },
  skeletonForecastHigh: {
    width: 25,
    height: 16,
    borderRadius: 8,
    marginBottom: 2,
  },
  skeletonForecastLow: {
    width: 20,
    height: 13,
    borderRadius: 6,
  },
  skeletonTitle: {
    width: 120,
    height: 18,
    borderRadius: 4,
  },
  skeletonSeeMore: {
    width: 60,
    height: 14,
    borderRadius: 4,
  },
  skeletonDayName: {
    width: 70,
    height: 16,
    borderRadius: 4,
    marginBottom: 2,
  },
  skeletonDate: {
    width: 50,
    height: 12,
    borderRadius: 4,
  },
  skeletonCondition: {
    width: 80,
    height: 12,
    borderRadius: 4,
  },
});
