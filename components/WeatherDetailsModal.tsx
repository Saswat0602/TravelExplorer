import { Ionicons } from '@expo/vector-icons';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import {
    FlatList,
    Modal,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { BORDER_RADIUS, SPACING } from '../utils/designSystem';

interface WeatherDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  selectedDay: any;
  getWeatherIcon: (condition: string) => any;
  getWeatherGradient: (condition: string, temp: number) => [string, string];
}

export function WeatherDetailsModal({
  visible,
  onClose,
  selectedDay,
  getWeatherIcon,
  getWeatherGradient,
}: WeatherDetailsModalProps) {
  const theme = useTheme();

  if (!selectedDay) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <ExpoLinearGradient
        colors={getWeatherGradient(selectedDay.condition?.text || '', selectedDay.avgtemp_c || 20)}
        style={styles.modalContainer}
      >
        <SafeAreaView style={styles.modalSafeArea}>
          {/* Beautiful Modal Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity 
              onPress={onClose}
              style={styles.closeButton}
            >
              <Ionicons name="chevron-down" size={28} color="white" />
            </TouchableOpacity>
            
            <View style={styles.modalHeaderContent}>
              <Text style={styles.modalTitle}>
                {selectedDay?.dayName} Weather
              </Text>
              <Text style={styles.modalSubtitle}>
                24 Hour Forecast
              </Text>
            </View>
            
            <View style={styles.headerSpacer} />
          </View>

          {/* Current Overview Card */}
          <View style={styles.overviewCard}>
            <View style={styles.overviewMain}>
              <Ionicons 
                name={getWeatherIcon(selectedDay.condition?.text || '')} 
                size={64} 
                color="white" 
              />
              <View style={styles.overviewTemp}>
                <Text style={styles.overviewTempText}>
                  {Math.round(selectedDay.avgtemp_c || 20)}°
                </Text>
                <Text style={styles.overviewCondition}>
                  {selectedDay.condition?.text || 'Clear'}
                </Text>
              </View>
            </View>
            
            <View style={styles.overviewStats}>
              <View style={styles.statItem}>
                <Ionicons name="thermometer" size={20} color="rgba(255,255,255,0.8)" />
                <Text style={styles.statLabel}>High/Low</Text>
                <Text style={styles.statValue}>
                  {Math.round(selectedDay.maxtemp_c || 25)}°/{Math.round(selectedDay.mintemp_c || 15)}°
                </Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="water" size={20} color="rgba(255,255,255,0.8)" />
                <Text style={styles.statLabel}>Humidity</Text>
                <Text style={styles.statValue}>{selectedDay.avghumidity || 60}%</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="leaf" size={20} color="rgba(255,255,255,0.8)" />
                <Text style={styles.statLabel}>Wind</Text>
                <Text style={styles.statValue}>{Math.round(selectedDay.maxwind_kph || 10)} km/h</Text>
              </View>
            </View>
          </View>

          {/* Hourly Forecast List */}
          <FlatList
            data={selectedDay.hourlyData}
            keyExtractor={(item) => item.hour.toString()}
            style={styles.hourlyList}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => (
              <View style={styles.hourlyCardContainer}>
                <View style={styles.hourlyCard}>
                  <View style={styles.hourlyCardContent}>
                    {/* Time */}
                    <View style={styles.hourlyTimeSection}>
                      <Text style={styles.timeText}>{item.time}</Text>
                      {index === 0 && <Text style={styles.nowLabel}>Now</Text>}
                    </View>
                    
                    {/* Weather Icon & Condition */}
                    <View style={styles.hourlyWeatherSection}>
                      <Ionicons 
                        name={item.condition.icon} 
                        size={28} 
                        color="white" 
                      />
                      <Text style={styles.hourlyCondition} numberOfLines={1}>
                        {item.condition.text}
                      </Text>
                    </View>
                    
                    {/* Temperature */}
                    <View style={styles.hourlyTempSection}>
                      <Text style={styles.hourlyTemp}>{item.temp_c}°</Text>
                      <Text style={styles.hourlyFeels}>
                        Feels {item.feelslike_c}°
                      </Text>
                    </View>
                    
                    {/* Details */}
                    <View style={styles.hourlyDetailsSection}>
                      <View style={styles.detailRow}>
                        <Ionicons name="water-outline" size={14} color="rgba(255,255,255,0.7)" />
                        <Text style={styles.detailText}>{item.humidity}%</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Ionicons name="leaf-outline" size={14} color="rgba(255,255,255,0.7)" />
                        <Text style={styles.detailText}>{item.wind_kph}km/h</Text>
                      </View>
                      {item.precip_mm > 0 && (
                        <View style={styles.detailRow}>
                          <Ionicons name="rainy-outline" size={14} color="rgba(255,255,255,0.7)" />
                          <Text style={styles.detailText}>{item.precip_mm}mm</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </View>
            )}
            contentContainerStyle={styles.hourlyListContent}
          />
        </SafeAreaView>
      </ExpoLinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Enhanced Modal Styles
  modalContainer: {
    flex: 1,
  },
  modalSafeArea: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  closeButton: {
    padding: SPACING.sm,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  modalHeaderContent: {
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  headerSpacer: {
    width: 44,
  },
  
  // Overview Card
  overviewCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BORDER_RADIUS.xl,
    margin: SPACING.lg,
    padding: SPACING.xl,
  },
  overviewMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  overviewTemp: {
    marginLeft: SPACING.xl,
    flex: 1,
  },
  overviewTempText: {
    fontSize: 52,
    fontWeight: '300',
    color: 'white',
    lineHeight: 58,
  },
  overviewCondition: {
    fontSize: 18,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.9)',
    marginTop: SPACING.xs,
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.7)',
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  
  // Hourly List
  hourlyList: {
    flex: 1,
  },
  hourlyListContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  hourlyCardContainer: {
    marginBottom: SPACING.md,
  },
  hourlyCard: {
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  hourlyCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  
  // Hourly Sections
  hourlyTimeSection: {
    width: 60,
    alignItems: 'center',
  },
  timeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  nowLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    fontWeight: '500',
    marginTop: 2,
  },
  hourlyWeatherSection: {
    flex: 2,
    alignItems: 'center',
  },
  hourlyCondition: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 11,
    fontWeight: '500',
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  hourlyTempSection: {
    flex: 1,
    alignItems: 'center',
  },
  hourlyTemp: {
    color: 'white',
    fontSize: 22,
    fontWeight: '700',
  },
  hourlyFeels: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    fontWeight: '500',
    marginTop: 2,
  },
  hourlyDetailsSection: {
    flex: 2,
    gap: SPACING.xs,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  detailText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    fontWeight: '500',
  },
});
