import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { CityWeatherCardProps } from '../types/weather.types';
import { BORDER_RADIUS, SPACING } from '../utils/designSystem';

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
        activeOpacity={0.8}
      >
        <View style={styles.errorState}>
          <Ionicons name="cloud-offline-outline" size={32} color={theme.textSecondary} />
          <Text style={[styles.errorText, { color: theme.textSecondary }]}>
            Weather unavailable
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  const { current, forecast } = weatherData;
  const today = forecast?.forecastday?.[0];
  const tomorrow = forecast?.forecastday?.[1];

  const getWeatherIcon = (condition: string) => {
    const conditionLower = condition?.toLowerCase() || '';
    if (conditionLower.includes('sun') || conditionLower.includes('clear')) return 'sunny';
    if (conditionLower.includes('cloud')) return 'cloudy';
    if (conditionLower.includes('rain')) return 'rainy';
    if (conditionLower.includes('snow')) return 'snow';
    if (conditionLower.includes('storm')) return 'thunderstorm';
    return 'partly-sunny';
  };

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: theme.card }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <Ionicons name="partly-sunny" size={20} color={theme.primary} />
          <Text style={[styles.title, { color: theme.text }]}>Weather</Text>
        </View>
        <TouchableOpacity style={styles.expandButton}>
          <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Current Weather */}
      <View style={styles.currentWeather}>
        <View style={styles.currentLeft}>
          <Text style={[styles.temperature, { color: theme.text }]}>
            {Math.round(current.temp_c)}°
          </Text>
          <Text style={[styles.condition, { color: theme.textSecondary }]}>
            {current.condition.text}
          </Text>
          <Text style={[styles.feelsLike, { color: theme.textSecondary }]}>
            Feels like {Math.round(current.feelslike_c)}°
          </Text>
        </View>
        
        <View style={styles.currentRight}>
          <Ionicons 
            name={getWeatherIcon(current.condition.text)} 
            size={48} 
            color={theme.primary} 
          />
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Ionicons name="water" size={14} color={theme.primary} />
          <Text style={[styles.statValue, { color: theme.text }]}>
            {current.humidity}%
          </Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
            Humidity
          </Text>
        </View>
        
        <View style={styles.stat}>
          <Ionicons name="eye" size={14} color={theme.primary} />
          <Text style={[styles.statValue, { color: theme.text }]}>
            {current.vis_km}km
          </Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
            Visibility
          </Text>
        </View>
        
        <View style={styles.stat}>
          <Ionicons name="speedometer" size={14} color={theme.primary} />
          <Text style={[styles.statValue, { color: theme.text }]}>
            {Math.round(current.wind_kph)}
          </Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
            km/h
          </Text>
        </View>
      </View>

      {/* Mini Forecast */}
      {today && tomorrow && (
        <View style={styles.forecast}>
          <View style={styles.forecastDay}>
            <Text style={[styles.dayLabel, { color: theme.textSecondary }]}>Today</Text>
            <Ionicons 
              name={getWeatherIcon(today.day.condition.text)} 
              size={16} 
              color={theme.primary} 
            />
            <Text style={[styles.tempRange, { color: theme.text }]}>
              {Math.round(today.day.maxtemp_c)}°/{Math.round(today.day.mintemp_c)}°
            </Text>
          </View>
          
          <View style={styles.forecastDay}>
            <Text style={[styles.dayLabel, { color: theme.textSecondary }]}>Tomorrow</Text>
            <Ionicons 
              name={getWeatherIcon(tomorrow.day.condition.text)} 
              size={16} 
              color={theme.primary} 
            />
            <Text style={[styles.tempRange, { color: theme.text }]}>
              {Math.round(tomorrow.day.maxtemp_c)}°/{Math.round(tomorrow.day.mintemp_c)}°
            </Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

function CityWeatherSkeleton() {
  const theme = useTheme();
  
  return (
    <View style={[styles.container, { backgroundColor: theme.card }]}>
      {/* Header Skeleton */}
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <View style={[styles.skeletonIcon, { backgroundColor: theme.textSecondary + '20' }]} />
          <View style={[styles.skeletonTitle, { backgroundColor: theme.textSecondary + '20' }]} />
        </View>
        <View style={[styles.skeletonChevron, { backgroundColor: theme.textSecondary + '20' }]} />
      </View>

      {/* Current Weather Skeleton */}
      <View style={styles.currentWeather}>
        <View style={styles.currentLeft}>
          <View style={[styles.skeletonTemp, { backgroundColor: theme.textSecondary + '20' }]} />
          <View style={[styles.skeletonCondition, { backgroundColor: theme.textSecondary + '20' }]} />
          <View style={[styles.skeletonFeels, { backgroundColor: theme.textSecondary + '20' }]} />
        </View>
        <View style={styles.currentRight}>
          <View style={[styles.skeletonWeatherIcon, { backgroundColor: theme.textSecondary + '20' }]} />
        </View>
      </View>

      {/* Stats Skeleton */}
      <View style={styles.statsRow}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={styles.stat}>
            <View style={[styles.skeletonStatIcon, { backgroundColor: theme.textSecondary + '20' }]} />
            <View style={[styles.skeletonStatValue, { backgroundColor: theme.textSecondary + '20' }]} />
            <View style={[styles.skeletonStatLabel, { backgroundColor: theme.textSecondary + '20' }]} />
          </View>
        ))}
      </View>

      {/* Forecast Skeleton */}
      <View style={styles.forecast}>
        {[1, 2].map((i) => (
          <View key={i} style={styles.forecastDay}>
            <View style={[styles.skeletonDayLabel, { backgroundColor: theme.textSecondary + '20' }]} />
            <View style={[styles.skeletonForecastIcon, { backgroundColor: theme.textSecondary + '20' }]} />
            <View style={[styles.skeletonTempRange, { backgroundColor: theme.textSecondary + '20' }]} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  expandButton: {
    padding: SPACING.xs,
  },
  currentWeather: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  currentLeft: {
    flex: 1,
  },
  temperature: {
    fontSize: 36,
    fontWeight: '300',
    lineHeight: 40,
  },
  condition: {
    fontSize: 16,
    marginTop: SPACING.xs,
    fontWeight: '500',
  },
  feelsLike: {
    fontSize: 14,
    marginTop: 2,
  },
  currentRight: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.xs,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 2,
  },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  forecast: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  forecastDay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.sm,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  tempRange: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  errorState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
  },
  errorText: {
    fontSize: 14,
    marginTop: SPACING.xs,
    fontWeight: '500',
  },
  
  // Skeleton styles
  skeletonIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  skeletonTitle: {
    width: 80,
    height: 18,
    borderRadius: 4,
  },
  skeletonChevron: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  skeletonTemp: {
    width: 80,
    height: 36,
    borderRadius: 6,
    marginBottom: 4,
  },
  skeletonCondition: {
    width: 120,
    height: 16,
    borderRadius: 4,
    marginBottom: 2,
  },
  skeletonFeels: {
    width: 100,
    height: 14,
    borderRadius: 4,
  },
  skeletonWeatherIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  skeletonStatIcon: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginBottom: 2,
  },
  skeletonStatValue: {
    width: 30,
    height: 16,
    borderRadius: 4,
    marginBottom: 2,
  },
  skeletonStatLabel: {
    width: 40,
    height: 11,
    borderRadius: 4,
  },
  skeletonDayLabel: {
    width: 50,
    height: 12,
    borderRadius: 4,
  },
  skeletonForecastIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  skeletonTempRange: {
    width: 60,
    height: 13,
    borderRadius: 4,
  },
});
