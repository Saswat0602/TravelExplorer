import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { BORDER_RADIUS, SPACING } from '../utils/designSystem';

export function CityWeatherSkeleton() {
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
            <View key={i} style={[styles.forecastRow, { backgroundColor: theme.card }]}>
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
                  <View style={[styles.skeletonForecastHigh, { backgroundColor: theme.textSecondary + '20' }]} />
                  <View style={[styles.skeletonForecastLow, { backgroundColor: theme.textSecondary + '20' }]} />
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
  
  // Main Card Skeleton
  weatherCard: {
    borderRadius: BORDER_RADIUS.xl,
    marginBottom: SPACING.sm,
  },
  cardContent: {
    padding: SPACING.lg,
  },
  
  // Skeleton styles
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
  tempSection: {
    flex: 1,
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
  forecastList: {
    gap: SPACING.md,
  },
  forecastRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
  },
  forecastLeft: {
    flex: 1,
  },
  forecastCenter: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  forecastRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  tempRange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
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
});
