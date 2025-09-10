import { Ionicons } from '@expo/vector-icons';
import { memo, useCallback, useState } from 'react';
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
import { WeatherForecastProps } from '../types/weather.types';
import { BORDER_RADIUS, COMMON_STYLES, SPACING } from '../utils/designSystem';
import { WeatherForecastSkeleton } from './WeatherForecastSkeleton';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Utility functions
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

// Component: Weather Icon
const WeatherIcon = memo(({ uri, size = 50, style }: { uri: string; size?: number; style?: any }) => (
  <Image 
    source={{ uri: `https:${uri}` }}
    style={[{ width: size, height: size }, style]}
  />
));
WeatherIcon.displayName = 'WeatherIcon';

// Component: Stat Card
const StatCard = memo(({ 
  icon, 
  value, 
  label, 
  theme, 
  size = 'small' 
}: {
  icon: string;
  value: string | number;
  label: string;
  theme: any;
  size?: 'small' | 'large';
}) => (
  <View style={[
    size === 'small' ? styles.detailCard : styles.modalStatCard, 
    { backgroundColor: theme.card }
  ]}>
    <View style={[styles.detailIconContainer, { backgroundColor: theme.primary + '20' }]}>
      <Ionicons name={icon as any} size={size === 'small' ? 18 : 24} color={theme.primary} />
    </View>
    <Text style={[
      size === 'small' ? styles.detailValue : styles.modalStatValue, 
      { color: theme.text }
    ]}>
      {value}
    </Text>
    <Text style={[
      size === 'small' ? styles.detailLabel : styles.modalStatLabel, 
      { color: theme.textSecondary }
    ]}>
      {label}
    </Text>
  </View>
));
StatCard.displayName = 'StatCard';

// Component: AQI Section
const AQISection = memo(({ airQuality, theme, showAQI }: { 
  airQuality: any; 
  theme: any; 
  showAQI: boolean; 
}) => {
  if (!showAQI || !airQuality) return null;

  const aqiIndex = airQuality['us-epa-index'];
  
  return (
    <View style={[styles.aqiSection, { backgroundColor: theme.card }]}>
      <Text style={[styles.aqiTitle, { color: theme.text }]}>Air Quality</Text>
      <View style={styles.aqiContent}>
        <View style={styles.aqiMain}>
          <View style={[styles.aqiCircle, { backgroundColor: getAQIColor(aqiIndex) }]}>
            <Text style={styles.aqiValue}>{aqiIndex}</Text>
          </View>
          <Text style={[styles.aqiLabel, { color: theme.text }]}>
            {getAQILabel(aqiIndex)}
          </Text>
        </View>
        <View style={styles.aqiDetails}>
          {[
            { key: 'PM2.5', value: Math.round(airQuality.pm2_5) },
            { key: 'PM10', value: Math.round(airQuality.pm10) },
            { key: 'O₃', value: Math.round(airQuality.o3) }
          ].map(({ key, value }) => (
            <View key={key} style={styles.aqiDetailRow}>
              <Text style={[styles.aqiDetailLabel, { color: theme.textSecondary }]}>{key}</Text>
              <Text style={[styles.aqiDetailValue, { color: theme.text }]}>
                {value} μg/m³
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
});
AQISection.displayName = 'AQISection';

// Component: Current Weather Card
const CurrentWeatherCard = memo(({ 
  current, 
  forecastToday, 
  theme, 
  onRefresh, 
  loading, 
  showAQI 
}: {
  current: any;
  forecastToday: any;
  theme: any;
  onRefresh?: () => void;
  loading: boolean;
  showAQI: boolean;
}) => (
  <View style={[styles.currentWeather, { backgroundColor: theme.background }]}>
    {/* Compact Header */}
    <View style={styles.currentHeader}>
      <View style={styles.mainWeatherRow}>
        <View style={styles.temperatureSection}>
          <Text style={[styles.temperature, { color: theme.text }]}>
            {Math.round(current.temp_c)}°
          </Text>
          <Text style={[styles.condition, { color: theme.textSecondary }]}>
            {current.condition?.text}
          </Text>
        </View>
        
        {current.condition?.icon && (
          <WeatherIcon uri={current.condition.icon} size={44} />
        )}
        
        <View style={styles.tempRange}>
          <Text style={[styles.highLow, { color: theme.text }]}>
            {Math.round(forecastToday?.day?.maxtemp_c || current.temp_c)}°
          </Text>
          <Text style={[styles.highLow, { color: theme.textSecondary }]}>
            {Math.round(forecastToday?.day?.mintemp_c || current.temp_c)}°
          </Text>
        </View>
      </View>

      {onRefresh && (
        <TouchableOpacity 
          onPress={onRefresh}
          disabled={loading}
          style={[styles.refreshButton, { backgroundColor: theme.primary + '15' }]}
        >
          <Ionicons name="refresh" size={20} color={theme.primary} />
        </TouchableOpacity>
      )}
    </View>

    {/* Compact Stats Grid */}
    <View style={styles.compactStatsGrid}>
      <StatCard 
        icon="water" 
        value={`${current.humidity}%`} 
        label="Humidity" 
        theme={theme} 
      />
      <StatCard 
        icon="navigate" 
        value={`${current.wind_kph}`} 
        label="Wind" 
        theme={theme} 
      />
      <StatCard 
        icon="eye" 
        value={`${current.vis_km}`} 
        label="Visibility" 
        theme={theme} 
      />
      <StatCard 
        icon="sunny" 
        value={current.uv} 
        label="UV" 
        theme={theme} 
      />
    </View>

    <AQISection airQuality={current.air_quality} theme={theme} showAQI={showAQI} />
  </View>
));
CurrentWeatherCard.displayName = 'CurrentWeatherCard';

// Component: Forecast Day Row
const ForecastDayRow = memo(({ 
  day, 
  index, 
  theme, 
  onPress 
}: {
  day: any;
  index: number;
  theme: any;
  onPress: () => void;
}) => {
  const date = new Date(day.date);
  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
  const isToday = index === 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.forecastRow, { backgroundColor: theme.background }]}
    >
      <View style={styles.forecastRowLeft}>
        <Text style={[styles.forecastDayName, { color: theme.text }]}>
          {isToday ? 'Today' : dayName}
        </Text>
      </View>

      <View style={styles.forecastRowCenter}>
        {day.day.condition?.icon && (
          <WeatherIcon uri={day.day.condition.icon} size={32} />
        )}
        <View style={styles.forecastStats}>
          <Ionicons name="rainy" size={12} color={theme.primary} />
          <Text style={[styles.rainChance, { color: theme.textSecondary }]}>
            {Math.round(day.day.daily_chance_of_rain)}%
          </Text>
        </View>
      </View>

      <View style={styles.forecastRowRight}>
        <Text style={[styles.forecastHighTemp, { color: theme.text }]}>
          {Math.round(day.day.maxtemp_c)}°
        </Text>
        <Text style={[styles.forecastLowTemp, { color: theme.textSecondary }]}>
          {Math.round(day.day.mintemp_c)}°
        </Text>
      </View>
    </TouchableOpacity>
  );
});
ForecastDayRow.displayName = 'ForecastDayRow';

// Component: Detail Modal
const DetailModal = memo(({ 
  selectedDay, 
  modalVisible, 
  scaleValue, 
  theme, 
  onClose 
}: {
  selectedDay: any;
  modalVisible: boolean;
  scaleValue: Animated.Value;
  theme: any;
  onClose: () => void;
}) => {
  if (!selectedDay) return null;

  const date = new Date(selectedDay.date);
  const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
  const fullDate = date.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const statsData = [
    { icon: 'rainy', value: `${Math.round(selectedDay.day.daily_chance_of_rain)}%`, label: 'Rain Chance' },
    { icon: 'water', value: `${selectedDay.day.avghumidity}%`, label: 'Humidity' },
    { icon: 'navigate', value: Math.round(selectedDay.day.maxwind_kph), label: 'Wind (km/h)' },
    { icon: 'eye', value: selectedDay.day.avgvis_km, label: 'Visibility (km)' },
    { icon: 'thermometer', value: Math.round(selectedDay.day.totalprecip_mm), label: 'Precipitation (mm)' },
    { icon: 'sunny', value: selectedDay.day.uv, label: 'UV Index' },
  ];

  return (
    <Modal visible={modalVisible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={onClose} />
        
        <Animated.View style={[
          styles.modalContent, 
          { backgroundColor: theme.background, transform: [{ scale: scaleValue }] }
        ]}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <View>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {selectedDay.index === 0 ? 'Today' : dayName}
              </Text>
              <Text style={[styles.modalSubtitle, { color: theme.textSecondary }]}>
                {fullDate}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Weather Main Info */}
            <View style={styles.modalWeatherMain}>
              {selectedDay.day.condition?.icon && (
                <WeatherIcon uri={selectedDay.day.condition.icon} size={80} />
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

            {/* Stats Grid */}
            <View style={styles.modalStatsGrid}>
              {statsData.map((stat, index) => (
                <StatCard 
                  key={index}
                  icon={stat.icon} 
                  value={stat.value} 
                  label={stat.label} 
                  theme={theme} 
                  size="large"
                />
              ))}
            </View>

            {/* Astro Info */}
            {selectedDay.astro && (
              <View style={[styles.astroCard, { backgroundColor: theme.card }]}>
                <Text style={[styles.astroTitle, { color: theme.text }]}>Sunrise & Sunset</Text>
                <View style={styles.astroInfo}>
                  <View style={styles.astroItem}>
                    <Ionicons name="sunny" size={20} color="#F59E0B" />
                    <View style={styles.astroTextContainer}>
                      <Text style={[styles.astroLabel, { color: theme.textSecondary }]}>Sunrise</Text>
                      <Text style={[styles.astroTime, { color: theme.text }]}>
                        {selectedDay.astro.sunrise}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.astroItem}>
                    <Ionicons name="moon" size={20} color="#6366F1" />
                    <View style={styles.astroTextContainer}>
                      <Text style={[styles.astroLabel, { color: theme.textSecondary }]}>Sunset</Text>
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
});
DetailModal.displayName = 'DetailModal';

// Main Component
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

  const handleDayPress = useCallback((day: any, index: number) => {
    setSelectedDay({ ...day, index });
    setModalVisible(true);
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [scaleValue]);

  const closeModal = useCallback(() => {
    Animated.timing(scaleValue, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setSelectedDay(null);
    });
  }, [scaleValue]);

  if (loading) {
    return <WeatherForecastSkeleton />;
  }

  if (!weatherData?.forecast) {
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

  return (
    <View style={[styles.container, { backgroundColor: theme.card }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        {location && (
          <View style={styles.locationContainer}>
            <Ionicons name="location" size={16} color={theme.primary} />
            <Text style={[styles.location, { color: theme.textSecondary }]}>
              {location.name}, {location.country}
            </Text>
          </View>
        )}
      </View>

      {/* Current Weather - Compact */}
      <CurrentWeatherCard 
        current={current}
        forecastToday={forecastday[0]}
        theme={theme}
        onRefresh={onRefresh}
        loading={loading}
        showAQI={showAQI}
      />
      
      {/* 3-Day Forecast */}
      <View style={styles.forecastContainer}>
        <Text style={[styles.forecastTitle, { color: theme.text }]}>3-Day Forecast</Text>
        <View style={styles.forecastDays}>
          {forecastday.map((day: any, index: number) => (
            <ForecastDayRow
              key={index}
              day={day}
              index={index}
              theme={theme}
              onPress={() => handleDayPress(day, index)}
            />
          ))}
        </View>
      </View>

      {/* Detail Modal */}
      <DetailModal 
        selectedDay={selectedDay}
        modalVisible={modalVisible}
        scaleValue={scaleValue}
        theme={theme}
        onClose={closeModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.sm,
    ...COMMON_STYLES.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  header: {
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  location: {
    fontSize: 14,
    marginLeft: SPACING.xs,
    fontWeight: '500',
  },

  // Empty State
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
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  noDataSubtext: {
    fontSize: 14,
    textAlign: 'center',
  },

  // Current Weather - Compact Design
  currentWeather: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  currentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  mainWeatherRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  temperatureSection: {
    flex: 1,
  },
  temperature: {
    fontSize: 32,
    fontWeight: '300',
    lineHeight: 36,
    letterSpacing: -1,
  },
  condition: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: SPACING.xs,
  },
  tempRange: {
    alignItems: 'flex-end',
  },
  highLow: {
    fontSize: 16,
    fontWeight: '600',
  },
  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Compact Stats Grid
  compactStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailCard: {
    width: '23%',
    padding: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  detailIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
  },

  // AQI Section - Compact
  aqiSection: {
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  aqiTitle: {
    fontSize: 14,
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  aqiValue: {
    color: 'white',
    fontSize: 14,
    fontWeight: '700',
  },
  aqiLabel: {
    fontSize: 12,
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
    marginBottom: SPACING.xs,
  },
  aqiDetailLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  aqiDetailValue: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Forecast Section
  forecastContainer: {
    width: '100%',
  },
  forecastTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  forecastDays: {
    gap: SPACING.xs,
  },
  forecastRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  forecastRowLeft: {
    width: 50,
  },
  forecastRowCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  forecastStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  forecastRowRight: {
    alignItems: 'flex-end',
    width: 50,
  },
  forecastDayName: {
    fontSize: 14,
    fontWeight: '600',
  },
  forecastHighTemp: {
    fontSize: 16,
    fontWeight: '700',
  },
  forecastLowTemp: {
    fontSize: 14,
    fontWeight: '500',
  },
  rainChance: {
    fontSize: 10,
    fontWeight: '500',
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
    fontSize: 22,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  modalSubtitle: {
    fontSize: 14,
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
  modalTemperatureInfo: {
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  modalHighTemp: {
    fontSize: 42,
    fontWeight: '300',
    letterSpacing: -1,
    marginBottom: SPACING.xs,
  },
  modalLowTemp: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: SPACING.sm,
  },
  modalCondition: {
    fontSize: 16,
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
    fontSize: 20,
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
    fontSize: 16,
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
    fontSize: 14,
    fontWeight: '700',
  },
});