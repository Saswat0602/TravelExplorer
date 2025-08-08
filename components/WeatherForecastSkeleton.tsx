import { View, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { BORDER_RADIUS, SPACING } from '../utils/designSystem';

export function WeatherForecastSkeleton() {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.card }]}>
      <View style={styles.header}>
        <View style={[styles.titleSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
      </View>
      
      <View style={styles.content}>
        {/* Current Weather Skeleton */}
        <View style={[styles.currentWeather, { backgroundColor: theme.background }]}>
          <View style={styles.currentHeader}>
            <View>
              <View style={[styles.currentTitleSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
              <View style={[styles.timestampSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
            </View>
            <View style={[styles.refreshButtonSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
          </View>

          <View style={styles.currentMainContent}>
            <View style={styles.temperatureSection}>
              <View style={[styles.temperatureSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
              <View style={[styles.feelsLikeSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
              <View style={[styles.highLowSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
            </View>

            <View style={styles.conditionSection}>
              <View style={[styles.weatherIconSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
              <View style={[styles.conditionTextSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
            </View>
          </View>

          <View style={styles.detailsGrid}>
            {[1, 2, 3, 4].map((i) => (
              <View key={i} style={[styles.detailCard, { backgroundColor: theme.card }]}>
                <View style={[styles.detailIconSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
                <View style={[styles.detailValueSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
                <View style={[styles.detailLabelSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
              </View>
            ))}
          </View>
        </View>

        {/* Forecast Skeleton */}
        <View style={styles.forecastContainer}>
          <View style={styles.forecastHeader}>
            <View style={[styles.forecastTitleSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
            <View style={[styles.forecastSubtitleSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
          </View>
          
          <View style={styles.forecastDays}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={[styles.forecastDayRow, { backgroundColor: theme.background }]}>
                <View style={styles.forecastRowLeft}>
                  <View style={[styles.dayNameSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
                  <View style={[styles.dayDateSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
                </View>
                <View style={styles.forecastRowCenter}>
                  <View style={[styles.forecastIconSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
                  <View style={[styles.forecastConditionSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
                </View>
                <View style={styles.forecastRowRight}>
                  <View style={[styles.highTempSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
                  <View style={[styles.lowTempSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
                  <View style={[styles.rainChanceSkeleton, { backgroundColor: theme.textSecondary + '20' }]} />
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginVertical: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  header: {
    marginBottom: SPACING.lg,
  },
  titleSkeleton: {
    height: 28,
    width: 200,
    borderRadius: 6,
  },
  content: {
    width: '100%',
  },
  currentWeather: {
    width: '100%',
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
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
    marginBottom: SPACING.md,
  },
  currentTitleSkeleton: {
    height: 20,
    width: 140,
    borderRadius: 4,
    marginBottom: 4,
  },
  timestampSkeleton: {
    height: 12,
    width: 80,
    borderRadius: 4,
  },
  refreshButtonSkeleton: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  currentMainContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  temperatureSection: {
    flex: 1,
  },
  temperatureSkeleton: {
    height: 48,
    width: 100,
    borderRadius: 6,
    marginBottom: 4,
  },
  feelsLikeSkeleton: {
    height: 14,
    width: 120,
    borderRadius: 4,
    marginBottom: 2,
  },
  highLowSkeleton: {
    height: 12,
    width: 100,
    borderRadius: 4,
  },
  conditionSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  weatherIconSkeleton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: 4,
  },
  conditionTextSkeleton: {
    height: 14,
    width: 80,
    borderRadius: 4,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  detailCard: {
    width: '48%',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  detailIconSkeleton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginBottom: 4,
  },
  detailValueSkeleton: {
    height: 16,
    width: 40,
    borderRadius: 4,
    marginBottom: 2,
  },
  detailLabelSkeleton: {
    height: 10,
    width: 60,
    borderRadius: 4,
  },
  forecastContainer: {
    width: '100%',
  },
  forecastHeader: {
    marginBottom: SPACING.lg,
  },
  forecastTitleSkeleton: {
    height: 20,
    width: 150,
    borderRadius: 4,
    marginBottom: 4,
  },
  forecastSubtitleSkeleton: {
    height: 12,
    width: 200,
    borderRadius: 4,
  },
  forecastDays: {
    gap: SPACING.sm,
  },
  forecastDayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  forecastRowLeft: {
    width: 60,
    alignItems: 'flex-start',
  },
  dayNameSkeleton: {
    height: 16,
    width: 50,
    borderRadius: 4,
    marginBottom: 2,
  },
  dayDateSkeleton: {
    height: 12,
    width: 40,
    borderRadius: 4,
  },
  forecastRowCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.md,
  },
  forecastIconSkeleton: {
    width: 35,
    height: 35,
    borderRadius: 18,
    marginRight: SPACING.sm,
  },
  forecastConditionSkeleton: {
    height: 12,
    width: 80,
    borderRadius: 4,
  },
  forecastRowRight: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  highTempSkeleton: {
    height: 18,
    width: 30,
    borderRadius: 4,
    marginBottom: 2,
  },
  lowTempSkeleton: {
    height: 14,
    width: 25,
    borderRadius: 4,
    marginBottom: 2,
  },
  rainChanceSkeleton: {
    height: 10,
    width: 35,
    borderRadius: 4,
  },
});
