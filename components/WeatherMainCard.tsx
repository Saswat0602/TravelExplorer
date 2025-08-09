import { Ionicons } from '@expo/vector-icons';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BORDER_RADIUS, SPACING } from '../utils/designSystem';

interface WeatherMainCardProps {
  current: any;
  cityName?: string;
  onPress?: () => void;
  getWeatherIcon: (condition: string) => any;
  getWeatherGradient: (condition: string, temp: number) => [string, string];
}

export function WeatherMainCard({
  current,
  cityName,
  onPress,
  getWeatherIcon,
  getWeatherGradient,
}: WeatherMainCardProps) {
  return (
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
            <Text style={styles.detailValue}>{current.vis_km || '10'}km</Text>
          </View>
        </View>
      </TouchableOpacity>
    </ExpoLinearGradient>
  );
}

const styles = StyleSheet.create({
  // Main Weather Card
  weatherCard: {
    borderRadius: BORDER_RADIUS.xl,
    marginBottom: SPACING.sm,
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
});
