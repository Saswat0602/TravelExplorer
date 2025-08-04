import React from 'react';
import { ActivityIndicator, Dimensions, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../hooks/useThemeColor';

const { width } = Dimensions.get('window');

export default function CityDetailsSkeleton() {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header Skeleton */}
      <View style={[styles.headerSkeleton, { backgroundColor: theme.border }]} />

      <View style={styles.content}>
        {/* Loading Indicator */}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
            Discovering amazing details about this city...
          </Text>
        </View>

        {/* Placeholder Sections */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.iconSkeleton, { backgroundColor: theme.border }]} />
            <View style={[styles.titleSkeleton, { backgroundColor: theme.border }]} />
          </View>
          <View style={[styles.textSkeleton, { backgroundColor: theme.border }]} />
          <View style={[styles.textSkeleton, { backgroundColor: theme.border }]} />
          <View style={[styles.textSkeleton, { width: '60%', backgroundColor: theme.border }]} />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.iconSkeleton, { backgroundColor: theme.border }]} />
            <View style={[styles.titleSkeleton, { backgroundColor: theme.border }]} />
          </View>
          {[1, 2, 3, 4, 5].map((item) => (
            <View key={item} style={styles.listItemSkeleton}>
              <View style={[styles.bulletSkeleton, { backgroundColor: theme.border }]} />
              <View style={[styles.listTextSkeleton, { backgroundColor: theme.border }]} />
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.iconSkeleton, { backgroundColor: theme.border }]} />
            <View style={[styles.titleSkeleton, { backgroundColor: theme.border }]} />
          </View>
          <View style={[styles.textSkeleton, { backgroundColor: theme.border }]} />
        </View>

        <View style={styles.actionButtonsSkeleton}>
          <View style={[styles.actionButtonSkeleton, { backgroundColor: theme.border }]} />
          <View style={[styles.actionButtonSkeleton, { backgroundColor: theme.border }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerSkeleton: {
    height: 300,
    width: '100%',
  },
  content: {
    padding: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
  },
  section: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconSkeleton: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  titleSkeleton: {
    width: 120,
    height: 18,
    borderRadius: 4,
    marginLeft: 8,
  },
  textSkeleton: {
    width: '100%',
    height: 16,
    borderRadius: 4,
    marginBottom: 8,
  },
  listItemSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  bulletSkeleton: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 12,
  },
  listTextSkeleton: {
    flex: 1,
    height: 16,
    borderRadius: 4,
  },
  actionButtonsSkeleton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 40,
  },
  actionButtonSkeleton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    marginHorizontal: 5,
  },
}); 