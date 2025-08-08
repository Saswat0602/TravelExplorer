import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { BORDER_RADIUS, COMMON_STYLES, SPACING } from '../utils/designSystem';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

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
  const [selectedDay, setSelectedDay] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [scaleValue] = useState(new Animated.Value(0));

  if (!weatherData || !weatherData.forecast) {
    return (
      <View style={[styles.container, { backgroundColor: theme.card }]}>
        <View style={styles.emptyState}>
          <View style={[styles.emptyIconContainer, { backgroundColor: theme.primary + '20' }]}>
            <Ionicons name="cloud-offline-outline" size={48} color={theme.primary} />
          </View>
          <Text style={[styles.noDataText, { color: theme.text }]}>
            Weather data unavailable
          </Text>
          <Text style={[styles.noDataSubtext, { color: theme.textSecondary }]}>
            Check your connection and try again
          </Text>
        </View>
      </View>
    );
  }

  const { current, forecast, location } = weatherData;
  const { forecastday } = forecast;

  const getAQIColor = (aqiIndex: number) => {
    if (aqiIndex <= 50) return '#10B981';
    if (aqiIndex <= 100) return '#F59E0B';
    if (aqiIndex <= 150) return '#EF4444';
    if (aqiIndex <= 200) return '#8B5CF6';
    if (aqiIndex <= 300) return '#6366F1';
    return '#DC2626';
  };

  const getAQILabel = (aqiIndex: number) => {
    if (aqiIndex <= 50) return 'Good';
    if (aqiIndex <= 100) return 'Moderate';
    if (aqiIndex <= 150) return 'Unhealthy for Sensitive';
    if (aqiIndex <= 200) return 'Unhealthy';
    if (aqiIndex <= 300) return 'Very Unhealthy';
    return 'Hazardous';
  };

  const handleDayPress = (day: any, index: number) => {
    setSelectedDay({ ...day, index });
    setModalVisible(true);
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(scaleValue, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setSelectedDay(null);
    });
  };

  const renderCurrentWeather = () => {
    if (!current) return null;

    return (
      <View style={[styles.currentWeather, { backgroundColor: theme.background }]}>
        <View style={styles.currentHeader}>
          <View>
            <Text style={[styles.currentTitle, { color: theme.text }]}>
              Current Weather
            </Text>
            <Text style={[styles.timestamp, { color: theme.textSecondary }]}>
              Updated just now
            </Text>
          </View>
          {onRefresh && (
            <TouchableOpacity 
              onPress={onRefresh}
              disabled={loading}
              style={[styles.refreshButton, { backgroundColor: theme.primary + '15' }]}
            >
              <Ionicons 
                name="refresh" 
                size={22} 
                color={theme.primary}
                style={loading ? styles.rotating : undefined}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.currentMainContent}>
          <View style={styles.temperatureSection}>
            <Text style={[styles.temperature, { color: theme.text }]}>
              {Math.round(current.temp_c)}°
            </Text>
            <Text style={[styles.feelsLike, { color: theme.textSecondary }]}>
              Feels like {Math.round(current.feelslike_c)}°C
            </Text>
            <Text style={[styles.highLow, { color: theme.textSecondary }]}>
              H: {Math.round(forecastday[0]?.day?.maxtemp_c || current.temp_c)}° 
              L: {Math.round(forecastday[0]?.day?.mintemp_c || current.temp_c)}°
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

        <View style={styles.currentDetailsGrid}>
          <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
            <View style={[styles.detailIconContainer, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons name="water" size={20} color={theme.primary} />
            </View>
            <Text style={[styles.detailValue, { color: theme.text }]}>
              {current.humidity}%
            </Text>
            <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
              Humidity
            </Text>
          </View>

          <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
            <View style={[styles.detailIconContainer, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons name="speedometer" size={20} color={theme.primary} />
            </View>
            <Text style={[styles.detailValue, { color: theme.text }]}>
              {current.pressure_mb}
            </Text>
            <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
              Pressure (mb)
            </Text>
          </View>

          <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
            <View style={[styles.detailIconContainer, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons name="navigate" size={20} color={theme.primary} />
            </View>
            <Text style={[styles.detailValue, { color: theme.text }]}>
              {current.wind_kph}
            </Text>
            <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
              Wind (km/h)
            </Text>
          </View>

          <View style={[styles.detailCard, { backgroundColor: theme.card }]}>
            <View style={[styles.detailIconContainer, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons name="sunny" size={20} color={theme.primary} />
            </View>
            <Text style={[styles.detailValue, { color: theme.text }]}>
              {current.uv}
            </Text>
            <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
              UV Index
            </Text>
          </View>
        </View>

        {showAQI && current.air_quality && (
          <View style={[styles.aqiSection, { backgroundColor: theme.card }]}>
            <Text style={[styles.aqiTitle, { color: theme.text }]}>
              Air Quality Index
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
                <View style={styles.aqiDetailRow}>
                  <Text style={[styles.aqiDetailLabel, { color: theme.textSecondary }]}>PM2.5</Text>
                  <Text style={[styles.aqiDetailValue, { color: theme.text }]}>
                    {Math.round(current.air_quality.pm2_5)} μg/m³
                  </Text>
                </View>
                <View style={styles.aqiDetailRow}>
                  <Text style={[styles.aqiDetailLabel, { color: theme.textSecondary }]}>PM10</Text>
                  <Text style={[styles.aqiDetailValue, { color: theme.text }]}>
                    {Math.round(current.air_quality.pm10)} μg/m³
                  </Text>
                </View>
                <View style={styles.aqiDetailRow}>
                  <Text style={[styles.aqiDetailLabel, { color: theme.textSecondary }]}>O₃</Text>
                  <Text style={[styles.aqiDetailValue, { color: theme.text }]}>
                    {Math.round(current.air_quality.o3)} μg/m³
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderForecastDay = (day: any, index: number) => {
    const date = new Date(day.date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const monthDay = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    const isToday = index === 0;

    return (
      <TouchableOpacity
        key={index}
        onPress={() => handleDayPress(day, index)}
        activeOpacity={0.7}
        style={[styles.forecastDayCard, { backgroundColor: theme.background }]}
      >
        <View style={styles.forecastCardHeader}>
          <Text style={[styles.forecastDayName, { color: theme.text }]}>
            {isToday ? 'Today' : dayName}
          </Text>
          <Text style={[styles.forecastDate, { color: theme.textSecondary }]}>
            {monthDay}
          </Text>
        </View>

        <View style={styles.forecastMainInfo}>
          <View style={styles.forecastWeatherIcon}>
            {day.day.condition?.icon && (
              <Image 
                source={{ uri: `https:${day.day.condition.icon}` }}
                style={styles.forecastIcon}
              />
            )}
          </View>

          <View style={styles.forecastTemps}>
            <Text style={[styles.forecastHighTemp, { color: theme.text }]}>
              {Math.round(day.day.maxtemp_c)}°
            </Text>
            <View style={styles.tempRange}>
              <View style={[styles.tempBar, { backgroundColor: theme.textSecondary + '30' }]}>
                <View style={[styles.tempBarFill, { backgroundColor: theme.primary }]} />
              </View>
            </View>
            <Text style={[styles.forecastLowTemp, { color: theme.textSecondary }]}>
              {Math.round(day.day.mintemp_c)}°
            </Text>
          </View>
        </View>

        <Text style={[styles.forecastCondition, { color: theme.textSecondary }]}>
          {day.day.condition?.text || 'Unknown'}
        </Text>

        <View style={styles.forecastQuickStats}>
          <View style={styles.quickStat}>
            <Ionicons name="rainy" size={16} color={theme.primary} />
            <Text style={[styles.quickStatText, { color: theme.textSecondary }]}>
              {Math.round(day.day.daily_chance_of_rain)}%
            </Text>
          </View>
          <View style={styles.quickStat}>
            <Ionicons name="water" size={16} color={theme.primary} />
            <Text style={[styles.quickStatText, { color: theme.textSecondary }]}>
              {day.day.avghumidity}%
            </Text>
          </View>
          <View style={styles.quickStat}>
            <Ionicons name="navigate" size={16} color={theme.primary} />
            <Text style={[styles.quickStatText, { color: theme.textSecondary }]}>
              {Math.round(day.day.maxwind_kph)} km/h
            </Text>
          </View>
        </View>

        <View style={[styles.tapHint, { backgroundColor: theme.primary + '10' }]}>
          <Text style={[styles.tapHintText, { color: theme.primary }]}>
            Tap for details
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderDetailModal = () => {
    if (!selectedDay) return null;

    const date = new Date(selectedDay.date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const fullDate = date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    return (
      <Modal
        visible={modalVisible}
        transparent
        animationType="none"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.modalBackdrop} 
            activeOpacity={1}
            onPress={closeModal}
          />
          
          <Animated.View 
            style={[
              styles.modalContent, 
              { 
                backgroundColor: theme.background,
                transform: [{ scale: scaleValue }]
              }
            ]}
          >
            <View style={styles.modalHeader}>
              <View>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  {selectedDay.index === 0 ? 'Today' : dayName}
                </Text>
                <Text style={[styles.modalSubtitle, { color: theme.textSecondary }]}>
                  {fullDate}
                </Text>
              </View>
              <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalWeatherMain}>
                {selectedDay.day.condition?.icon && (
                  <Image 
                    source={{ uri: `https:${selectedDay.day.condition.icon}` }}
                    style={styles.modalWeatherIcon}
                  />
                )}
                <View style={styles.modalTemperatureInfo}>
                  <Text style={[styles.modalHighTemp, { color: theme.text }]}>
                    {Math.round(selectedDay.day.maxtemp_c)}°
                  </Text>
                  <Text style={[styles.modalLowTemp, { color: theme.textSecondary }]}>
                    Low {Math.round(selectedDay.day.mintemp_c)}°
                  </Text>
                  <Text style={[styles.modalCondition, { color: theme.text }]}>
                    {selectedDay.day.condition?.text || 'Unknown'}
                  </Text>
                </View>
              </View>

              <View style={styles.modalStatsGrid}>
                <View style={[styles.modalStatCard, { backgroundColor: theme.card }]}>
                  <Ionicons name="rainy" size={24} color={theme.primary} />
                  <Text style={[styles.modalStatValue, { color: theme.text }]}>
                    {Math.round(selectedDay.day.daily_chance_of_rain)}%
                  </Text>
                  <Text style={[styles.modalStatLabel, { color: theme.textSecondary }]}>
                    Chance of Rain
                  </Text>
                </View>

                <View style={[styles.modalStatCard, { backgroundColor: theme.card }]}>
                  <Ionicons name="water" size={24} color={theme.primary} />
                  <Text style={[styles.modalStatValue, { color: theme.text }]}>
                    {selectedDay.day.avghumidity}%
                  </Text>
                  <Text style={[styles.modalStatLabel, { color: theme.textSecondary }]}>
                    Humidity
                  </Text>
                </View>

                <View style={[styles.modalStatCard, { backgroundColor: theme.card }]}>
                  <Ionicons name="navigate" size={24} color={theme.primary} />
                  <Text style={[styles.modalStatValue, { color: theme.text }]}>
                    {Math.round(selectedDay.day.maxwind_kph)}
                  </Text>
                  <Text style={[styles.modalStatLabel, { color: theme.textSecondary }]}>
                    Wind (km/h)
                  </Text>
                </View>

                <View style={[styles.modalStatCard, { backgroundColor: theme.card }]}>
                  <Ionicons name="eye" size={24} color={theme.primary} />
                  <Text style={[styles.modalStatValue, { color: theme.text }]}>
                    {selectedDay.day.avgvis_km}
                  </Text>
                  <Text style={[styles.modalStatLabel, { color: theme.textSecondary }]}>
                    Visibility (km)
                  </Text>
                </View>

                <View style={[styles.modalStatCard, { backgroundColor: theme.card }]}>
                  <Ionicons name="thermometer" size={24} color={theme.primary} />
                  <Text style={[styles.modalStatValue, { color: theme.text }]}>
                    {Math.round(selectedDay.day.totalprecip_mm)}
                  </Text>
                  <Text style={[styles.modalStatLabel, { color: theme.textSecondary }]}>
                    Precipitation (mm)
                  </Text>
                </View>

                <View style={[styles.modalStatCard, { backgroundColor: theme.card }]}>
                  <Ionicons name="sunny" size={24} color={theme.primary} />
                  <Text style={[styles.modalStatValue, { color: theme.text }]}>
                    {selectedDay.day.uv}
                  </Text>
                  <Text style={[styles.modalStatLabel, { color: theme.textSecondary }]}>
                    UV Index
                  </Text>
                </View>
              </View>

              {selectedDay.astro && (
                <View style={[styles.astroCard, { backgroundColor: theme.card }]}>
                  <Text style={[styles.astroTitle, { color: theme.text }]}>
                    Sunrise & Sunset
                  </Text>
                  <View style={styles.astroInfo}>
                    <View style={styles.astroItem}>
                      <Ionicons name="sunny" size={20} color="#F59E0B" />
                      <View style={styles.astroTextContainer}>
                        <Text style={[styles.astroLabel, { color: theme.textSecondary }]}>
                          Sunrise
                        </Text>
                        <Text style={[styles.astroTime, { color: theme.text }]}>
                          {selectedDay.astro.sunrise}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.astroItem}>
                      <Ionicons name="moon" size={20} color="#6366F1" />
                      <View style={styles.astroTextContainer}>
                        <Text style={[styles.astroLabel, { color: theme.textSecondary }]}>
                          Sunset
                        </Text>
                        <Text style={[styles.astroTime, { color: theme.text }]}>
                          {selectedDay.astro.sunset}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              )}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.card }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>
            {title}
          </Text>
          {location && (
            <View style={styles.locationContainer}>
              <Ionicons name="location" size={18} color={theme.primary} />
              <Text style={[styles.location, { color: theme.textSecondary }]}>
                {location.name}, {location.country}
              </Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.content}>
          {renderCurrentWeather()}
          
          <View style={styles.forecastContainer}>
            <View style={styles.forecastHeader}>
              <Text style={[styles.forecastTitle, { color: theme.text }]}>
                3-Day Forecast
              </Text>
              <Text style={[styles.forecastSubtitle, { color: theme.textSecondary }]}>
                Tap any day for detailed information
              </Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.forecastDays}>
                {forecastday.map((day: any, index: number) => 
                  renderForecastDay(day, index)
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </ScrollView>

      {renderDetailModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginVertical: SPACING.sm,
    ...COMMON_STYLES.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  header: {
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  location: {
    fontSize: 16,
    marginLeft: SPACING.xs,
    fontWeight: '500',
  },
  scrollContent: {
    paddingRight: SPACING.lg,
  },
  content: {
    flexDirection: 'row',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl * 2,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  noDataText: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  noDataSubtext: {
    fontSize: 16,
    textAlign: 'center',
  },
  currentWeather: {
    width: 320,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginRight: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  currentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
  },
  currentTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  timestamp: {
    fontSize: 12,
    marginTop: SPACING.xs,
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotating: {
    transform: [{ rotate: '360deg' }],
  },
  currentMainContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
  },
  temperatureSection: {
    flex: 1,
  },
  temperature: {
    fontSize: 72,
    fontWeight: '300',
    lineHeight: 80,
    letterSpacing: -2,
  },
  feelsLike: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: -SPACING.xs,
  },
  highLow: {
    fontSize: 14,
    marginTop: SPACING.xs,
  },
  conditionSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  weatherIcon: {
    width: 80,
    height: 80,
  },
  conditionText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: SPACING.sm,
    maxWidth: 120,
  },
  currentDetailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  detailCard: {
    width: '48%',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  detailIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  detailValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  aqiSection: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },
  aqiTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  aqiContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aqiMain: {
    alignItems: 'center',
    marginRight: SPACING.lg,
  },
  aqiCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  aqiValue: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  aqiLabel: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  aqiDetails: {
    flex: 1,
  },
  aqiDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  aqiDetailLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  aqiDetailValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  forecastContainer: {
    minWidth: 280,
  },
  forecastHeader: {
    marginBottom: SPACING.lg,
  },
  forecastTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  forecastSubtitle: {
    fontSize: 14,
    marginTop: SPACING.xs,
  },
  forecastDays: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  forecastDayCard: {
    width: 200,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  forecastCardHeader: {
    marginBottom: SPACING.md,
  },
  forecastDayName: {
    fontSize: 18,
    fontWeight: '700',
  },
  forecastDate: {
    fontSize: 14,
    marginTop: SPACING.xs,
  },
  forecastMainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  forecastWeatherIcon: {
    marginRight: SPACING.md,
  },
  forecastIcon: {
    width: 60,
    height: 60,
  },
  forecastTemps: {
    flex: 1,
    alignItems: 'flex-end',
  },
  forecastHighTemp: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  tempRange: {
    width: 80,
    marginBottom: SPACING.xs,
  },
  tempBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  tempBarFill: {
    height: '100%',
    width: '70%',
    borderRadius: 2,
  },
  forecastLowTemp: {
    fontSize: 16,
    fontWeight: '500',
  },
  forecastCondition: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  forecastQuickStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.md,
  },
  quickStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  quickStatText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tapHint: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  tapHintText: {
    fontSize: 12,
    fontWeight: '600',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    width: screenWidth * 0.9,
    maxHeight: screenHeight * 0.8,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  modalSubtitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalWeatherMain: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  modalWeatherIcon: {
    width: 100,
    height: 100,
    marginBottom: SPACING.md,
  },
  modalTemperatureInfo: {
    alignItems: 'center',
  },
  modalHighTemp: {
    fontSize: 48,
    fontWeight: '300',
    letterSpacing: -1,
    marginBottom: SPACING.xs,
  },
  modalLowTemp: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: SPACING.sm,
  },
  modalCondition: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  modalStatCard: {
    width: '48%',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  modalStatValue: {
    fontSize: 22,
    fontWeight: '700',
    marginVertical: SPACING.sm,
  },
  modalStatLabel: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  astroCard: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  astroTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  astroInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  astroItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  astroTextContainer: {
    marginLeft: SPACING.sm,
    alignItems: 'flex-start',
  },
  astroLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  astroTime: {
    fontSize: 16,
    fontWeight: '700',
  },
});