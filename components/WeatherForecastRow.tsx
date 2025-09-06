import { Ionicons } from '@expo/vector-icons';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BORDER_RADIUS, SPACING } from '../utils/designSystem';

interface WeatherForecastRowProps {
  day: any;
  dayName: string;
  date: string;
  onPress: () => void;
  getWeatherIcon: (condition: string) => any;
  getWeatherGradient: (condition: string, temp: number) => [string, string];
}

export function WeatherForecastRow({
  day,
  dayName,
  date,
  onPress,
  getWeatherIcon,
  getWeatherGradient,
}: WeatherForecastRowProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <ExpoLinearGradient
        colors={getWeatherGradient(day.condition.text, day.avgtemp_c)}
        style={styles.forecastRow}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.forecastLeft}>
          <Text style={styles.forecastDayName}>
            {dayName}
          </Text>
          <Text style={styles.forecastDate}>
            {date}
          </Text>
        </View>
        
        <View style={styles.forecastCenter}>
          <Ionicons 
            name={getWeatherIcon(day.condition.text)} 
            size={20} 
            color="white" 
          />
          <Text style={styles.forecastCondition} numberOfLines={1}>
            {day.condition.text.length > 12 
              ? day.condition.text.substring(0, 12) + '...'
              : day.condition.text
            }
          </Text>
        </View>
        
        <View style={styles.forecastRight}>
          <View style={styles.tempRange}>
            <Text style={styles.forecastHigh}>
              {Math.round(day.maxtemp_c)}°
            </Text>
            <Text style={styles.forecastLow}>
              {Math.round(day.mintemp_c)}°
            </Text>
          </View>
          {day.daily_chance_of_rain > 0 && (
            <View style={styles.rainInfo}>
              <Ionicons name="water" size={12} color="rgba(255,255,255,0.9)" />
              <Text style={styles.rainPercent}>
                {day.daily_chance_of_rain}%
              </Text>
            </View>
          )}
        </View>
      </ExpoLinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  forecastRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.xs,
  },
  forecastLeft: {
    flex: 1,
  },
  forecastDayName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
    color: 'white',
  },
  forecastDate: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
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
    color: 'rgba(255,255,255,0.9)',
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
    color: 'white',
  },
  forecastLow: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
  },
  rainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  rainPercent: {
    fontSize: 10,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.9)',
  },
});
