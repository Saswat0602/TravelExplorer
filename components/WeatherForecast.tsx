import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { BORDER_RADIUS, COMMON_STYLES, SPACING, TYPOGRAPHY } from '../utils/designSystem';

interface WeatherForecastProps {
  weatherData: any;
  title?: string;
  showAQI?: boolean;
  onRefresh?: () => void;
  loading?: boolean;
}

export function WeatherForecast({ 
  weatherData, 
  title = "Weather Forecast", 
  showAQI = true,
  onRefresh,
  loading = false 
}: WeatherForecastProps) {
  const theme = useTheme();

  if (!weatherData || !weatherData.forecast) {
    return (
      <View style={[styles.container, { backgroundColor: theme.card }]}>
        <Text style={[styles.noDataText, { color: theme.textSecondary }]}>
          Weather data not available
        </Text>
      </View>
    );
  }

  const { current, forecast, location } = weatherData;
  const { forecastday } = forecast;

  const getAQIColor = (aqiIndex: number) => {
    if (aqiIndex <= 50) return '#4CAF50'; // Good - Green
    if (aqiIndex <= 100) return '#FF9800'; // Moderate - Orange
    if (aqiIndex <= 150) return '#FF5722'; // Unhealthy for Sensitive - Red
    if (aqiIndex <= 200) return '#9C27B0'; // Unhealthy - Purple
    if (aqiIndex <= 300) return '#795548'; // Very Unhealthy - Brown
    return '#F44336'; // Hazardous - Dark Red
  };

  const getAQILabel = (aqiIndex: number) => {
    if (aqiIndex <= 50) return 'Good';
    if (aqiIndex <= 100) return 'Moderate';
    if (aqiIndex <= 150) return 'Unhealthy for Sensitive';
    if (aqiIndex <= 200) return 'Unhealthy';
    if (aqiIndex <= 300) return 'Very Unhealthy';
    return 'Hazardous';
  };

  const renderCurrentWeather = () => {
    if (!current) return null;

    return (
      <View style={[styles.currentWeather, { backgroundColor: theme.background }]}>
        <View style={styles.currentHeader}>
          <Text style={[styles.currentTitle, { color: theme.text }]}>
            Current Weather
          </Text>
          {onRefresh && (
            <TouchableOpacity 
              onPress={onRefresh}
              disabled={loading}
              style={styles.refreshButton}
            >
              <Ionicons 
                name={loading ? "refresh" : "refresh-outline"} 
                size={20} 
                color={theme.primary}
                style={loading ? styles.rotating : undefined}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.currentContent}>
          <View style={styles.temperatureSection}>
            <Text style={[styles.temperature, { color: theme.text }]}>
              {Math.round(current.temp_c)}°C
            </Text>
            <Text style={[styles.feelsLike, { color: theme.textSecondary }]}>
              Feels like {Math.round(current.feelslike_c)}°C
            </Text>
          </View>

          <View style={styles.conditionSection}>
            {current.condition?.icon && (
              <Image 
                source={{ uri: `https:${current.condition.icon}` }}
                style={styles.weatherIcon}
              />
            )}
            <Text style={[styles.conditionText, { color: theme.text }]}>
              {current.condition?.text || 'Unknown'}
            </Text>
          </View>
        </View>

        <View style={styles.currentDetails}>
          <View style={styles.detailItem}>
            <Ionicons name="water" size={16} color={theme.primary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              {current.humidity}%
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="speedometer" size={16} color={theme.primary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              {current.pressure_mb} mb
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="airplane" size={16} color={theme.primary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              {current.wind_kph} km/h
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="sunny" size={16} color={theme.primary} />
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>
              UV {current.uv}
            </Text>
          </View>
        </View>

        {showAQI && current.air_quality && (
          <View style={[styles.aqiSection, { backgroundColor: theme.background }]}>
            <Text style={[styles.aqiTitle, { color: theme.text }]}>
              Air Quality
            </Text>
            <View style={styles.aqiContent}>
              <View style={styles.aqiMain}>
                <View style={[
                  styles.aqiCircle, 
                  { backgroundColor: getAQIColor(current.air_quality['us-epa-index']) }
                ]}>
                  <Text style={styles.aqiValue}>
                    {current.air_quality['us-epa-index']}
                  </Text>
                </View>
                <Text style={[styles.aqiLabel, { color: theme.text }]}>
                  {getAQILabel(current.air_quality['us-epa-index'])}
                </Text>
              </View>
              <View style={styles.aqiDetails}>
                <Text style={[styles.aqiDetailText, { color: theme.textSecondary }]}>
                  PM2.5: {current.air_quality.pm2_5} μg/m³
                </Text>
                <Text style={[styles.aqiDetailText, { color: theme.textSecondary }]}>
                  PM10: {current.air_quality.pm10} μg/m³
                </Text>
                <Text style={[styles.aqiDetailText, { color: theme.textSecondary }]}>
                  O₃: {current.air_quality.o3} μg/m³
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderForecastDay = (day: any, index: number) => {
    const date = new Date(day.date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return (
      <View key={index} style={[styles.forecastDay, { backgroundColor: theme.background }]}>
        <View style={styles.dayHeader}>
          <Text style={[styles.dayName, { color: theme.text }]}>
            {index === 0 ? 'Today' : dayName}
          </Text>
          <Text style={[styles.dayDate, { color: theme.textSecondary }]}>
            {monthDay}
          </Text>
        </View>

        <View style={styles.dayContent}>
          {day.day.condition?.icon && (
            <Image 
              source={{ uri: `https:${day.day.condition.icon}` }}
              style={styles.dayIcon}
            />
          )}
          
          <View style={styles.dayInfo}>
            <Text style={[styles.dayCondition, { color: theme.text }]}>
              {day.day.condition?.text || 'Unknown'}
            </Text>
            <Text style={[styles.dayTemp, { color: theme.text }]}>
              {Math.round(day.day.maxtemp_c)}° / {Math.round(day.day.mintemp_c)}°
            </Text>
          </View>
        </View>

        <View style={styles.dayDetails}>
          <View style={styles.dayDetailItem}>
            <Ionicons name="water" size={12} color={theme.primary} />
            <Text style={[styles.dayDetailText, { color: theme.textSecondary }]}>
              {day.day.avghumidity}%
            </Text>
          </View>
          <View style={styles.dayDetailItem}>
            <Ionicons name="rainy" size={12} color={theme.primary} />
            <Text style={[styles.dayDetailText, { color: theme.textSecondary }]}>
              {day.day.totalprecip_mm}mm
            </Text>
          </View>
          <View style={styles.dayDetailItem}>
            <Ionicons name="airplane" size={12} color={theme.primary} />
            <Text style={[styles.dayDetailText, { color: theme.textSecondary }]}>
              {day.day.maxwind_kph} km/h
            </Text>
          </View>
        </View>

        {day.astro && (
          <View style={styles.astroSection}>
            <View style={styles.astroItem}>
              <Ionicons name="sunny" size={12} color={theme.accent} />
              <Text style={[styles.astroText, { color: theme.textSecondary }]}>
                {day.astro.sunrise}
              </Text>
            </View>
            <View style={styles.astroItem}>
              <Ionicons name="moon" size={12} color={theme.accent} />
              <Text style={[styles.astroText, { color: theme.textSecondary }]}>
                {day.astro.sunset}
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.card }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          {title}
        </Text>
        {location && (
          <Text style={[styles.location, { color: theme.textSecondary }]}>
            {location.name}, {location.country}
          </Text>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.content}>
          {renderCurrentWeather()}
          
          <View style={styles.forecastContainer}>
            <Text style={[styles.forecastTitle, { color: theme.text }]}>
              3-Day Forecast
            </Text>
            <View style={styles.forecastDays}>
              {forecastday.map((day: any, index: number) => 
                renderForecastDay(day, index)
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
    ...COMMON_STYLES.card,
  },
  header: {
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: TYPOGRAPHY.h3.fontSize,
    fontWeight: TYPOGRAPHY.h3.fontWeight as any,
  },
  location: {
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
    marginTop: SPACING.xs,
  },
  content: {
    flexDirection: 'row',
  },
  currentWeather: {
    width: 280,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginRight: SPACING.md,
  },
  currentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  currentTitle: {
    fontSize: TYPOGRAPHY.h4.fontSize,
    fontWeight: TYPOGRAPHY.h4.fontWeight as any,
  },
  refreshButton: {
    padding: SPACING.xs,
  },
  rotating: {
    transform: [{ rotate: '360deg' }],
  },
  currentContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  temperatureSection: {
    flex: 1,
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  feelsLike: {
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
  },
  conditionSection: {
    alignItems: 'center',
  },
  weatherIcon: {
    width: 64,
    height: 64,
  },
  conditionText: {
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  currentDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailText: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    marginTop: SPACING.xs,
  },
  aqiSection: {
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
  },
  aqiTitle: {
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  aqiContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aqiMain: {
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  aqiCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  aqiValue: {
    color: 'white',
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
    fontWeight: 'bold',
  },
  aqiLabel: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    textAlign: 'center',
  },
  aqiDetails: {
    flex: 1,
  },
  aqiDetailText: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    marginBottom: SPACING.xs,
  },
  forecastContainer: {
    marginLeft: SPACING.sm,
  },
  forecastTitle: {
    fontSize: TYPOGRAPHY.h4.fontSize,
    fontWeight: TYPOGRAPHY.h4.fontWeight as any,
    marginBottom: SPACING.sm,
  },
  forecastDays: {
    flexDirection: 'row',
  },
  forecastDay: {
    width: 120,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    marginRight: SPACING.sm,
  },
  dayHeader: {
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  dayName: {
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
    fontWeight: '600',
  },
  dayDate: {
    fontSize: TYPOGRAPHY.caption.fontSize,
  },
  dayContent: {
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  dayIcon: {
    width: 48,
    height: 48,
    marginBottom: SPACING.xs,
  },
  dayInfo: {
    alignItems: 'center',
  },
  dayCondition: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  dayTemp: {
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
    fontWeight: '600',
  },
  dayDetails: {
    marginBottom: SPACING.sm,
  },
  dayDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  dayDetailText: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    marginLeft: SPACING.xs,
  },
  astroSection: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    paddingTop: SPACING.sm,
  },
  astroItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  astroText: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    marginLeft: SPACING.xs,
  },
  noDataText: {
    textAlign: 'center',
    fontSize: TYPOGRAPHY.body.fontSize,
    padding: SPACING.lg,
  },
}); 