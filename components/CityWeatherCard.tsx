import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { CityWeatherCardProps } from '../types/weather.types';
import { BORDER_RADIUS, SPACING } from '../utils/designSystem';
import { CityWeatherSkeleton } from './CityWeatherSkeleton';
import { WeatherDetailsModal } from './WeatherDetailsModal';
import { WeatherForecastRow } from './WeatherForecastRow';
import { WeatherMainCard } from './WeatherMainCard';



export function CityWeatherCard({ 
  weatherData, 
  loading = false, 
  onPress,
  cityName 
}: CityWeatherCardProps) {
  const theme = useTheme();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<any>(null);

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

  const getWeatherGradient = (condition: string, temp: number): [string, string] => {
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
    if (index === 0) return 'Today';
    if (index === 1) return 'Tomorrow';
    const date = new Date(dateString);
    return date.toLocaleDateString('en', { weekday: 'short' });
  };

  const getFormattedDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Generate mock hourly data for selected day
  const generateHourlyData = (dayData: any) => {
    const hours = [];
    const baseTemp = dayData.avgtemp_c || 20;
    const condition = dayData.condition?.text || 'Clear';
    
    for (let i = 0; i < 24; i++) {
      const hour = i;
      const time = i === 0 ? '12 AM' : i < 12 ? `${i} AM` : i === 12 ? '12 PM' : `${i - 12} PM`;
      
      // Create temperature variation throughout the day
      let temp = baseTemp;
      if (i >= 6 && i <= 14) { // Daytime - warmer
        temp = baseTemp + Math.sin((i - 6) / 8 * Math.PI) * 8;
      } else { // Night time - cooler
        temp = baseTemp - 5 + Math.random() * 3;
      }
      
      hours.push({
        time,
        hour,
        temp_c: Math.round(temp),
        condition: {
          text: condition,
          icon: getWeatherIcon(condition)
        },
        humidity: Math.round(40 + Math.random() * 40),
        wind_kph: Math.round(5 + Math.random() * 15),
        feelslike_c: Math.round(temp + (Math.random() - 0.5) * 4),
        precip_mm: Math.random() > 0.7 ? Math.round(Math.random() * 2 * 10) / 10 : 0
      });
    }
    return hours;
  };

  const openDayDetails = (dayData: any, dayName: string) => {
    setSelectedDay({ ...dayData, dayName, hourlyData: generateHourlyData(dayData) });
    setShowDetailsModal(true);
  };

  return (
    <View style={styles.container}>
      {/* Main Weather Card */}
      <WeatherMainCard
        current={current}
        cityName={cityName}
        onPress={onPress}
        getWeatherIcon={getWeatherIcon}
        getWeatherGradient={getWeatherGradient}
      />

      {/* Forecast Section */}
      {forecastDays.length > 1 && (
        <View style={[styles.forecastCard, { backgroundColor: theme.card }]}>
          <View style={styles.forecastHeader}>
            <Text style={[styles.forecastTitle, { color: theme.text }]}>
              Next 3 Days
            </Text>
            <TouchableOpacity onPress={() => openDayDetails(current, 'Today')}>
              <Text style={[styles.seeMoreText, { color: theme.primary }]}>
                See more
              </Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.forecastList}>
            {forecastDays.slice(0, 3).map((day: any, index: number) => (
              <WeatherForecastRow
                key={day.date}
                day={day.day}
                dayName={getDayName(day.date, index)}
                date={getFormattedDate(day.date)}
                onPress={() => openDayDetails(day.day, getDayName(day.date, index))}
                getWeatherIcon={getWeatherIcon}
                getWeatherGradient={getWeatherGradient}
              />
            ))}
          </View>
        </View>
      )}

      {/* Weather Details Modal */}
      <WeatherDetailsModal
        visible={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        selectedDay={selectedDay}
        getWeatherIcon={getWeatherIcon}
        getWeatherGradient={getWeatherGradient}
      />
    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.sm,
  },
  
  // Forecast Card
  forecastCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.sm,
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

});
