import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CustomHeader } from '../../components/CustomHeader';
import { databaseService } from '../../database';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useTheme } from '../../hooks/useThemeColor';

export default function ExploreScreen() {
  const router = useRouter();
  const theme = useTheme();
  
  const { user } = useAppSelector((state: any) => state.user);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Load recent searches when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadRecentSearches();
    }, [])
  );

  const loadRecentSearches = async () => {
    try {
      if (user?.id) {
        setLoading(true);
        const recent = await databaseService.getRecentSearches(user.id, 5);
        setRecentSearches(recent);
      }
    } catch (error) {
      console.error('Error loading recent searches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecentSearchPress = (searchQuery: string) => {
    router.push({
      pathname: '/search' as any,
      params: { initialQuery: searchQuery }
    });
  };

  const handleClearRecentSearches = async () => {
    try {
      if (user?.id) {
        await databaseService.clearSearchHistory(user.id);
        setRecentSearches([]);
        // Reload recent searches after clearing
        await loadRecentSearches();
      }
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  };

  const renderRecentSearchItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      style={[styles.recentSearchItem, { backgroundColor: theme.card }]}
      onPress={() => handleRecentSearchPress(item)}
    >
      <Ionicons name="time-outline" size={16} color={theme.textSecondary} />
      <Text style={[styles.recentSearchText, { color: theme.text }]}>{item}</Text>
      <Ionicons name="arrow-up" size={16} color={theme.textSecondary} />
    </TouchableOpacity>
  );

  const renderRecentSearches = () => {
    if (recentSearches.length === 0) return null;
    
    return (
      <View style={styles.recentSearchesSection}>
        <View style={styles.recentSearchesHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Searches</Text>
          <TouchableOpacity onPress={handleClearRecentSearches}>
            <Text style={[styles.clearButton, { color: theme.primary }]}>Clear All</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={recentSearches}
          renderItem={renderRecentSearchItem}
          keyExtractor={(item) => item}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <CustomHeader title="Explore" />
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>Discover Amazing Places</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Search for cities and explore their attractions
        </Text>
        
        <TouchableOpacity
          style={[styles.searchButton, { backgroundColor: theme.primary }]}
          onPress={() => router.push('/search' as any)}
        >
          <Ionicons name="search" size={24} color={theme.card} />
          <Text style={[styles.searchButtonText, { color: theme.card }]}>Search Cities</Text>
        </TouchableOpacity>

        {renderRecentSearches()}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginBottom: 30,
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  recentSearchesSection: {
    marginTop: 20,
  },
  recentSearchesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  clearButton: {
    fontSize: 14,
    fontWeight: '500',
  },
  recentSearchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
    marginBottom: 8,
  },
  recentSearchText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
});
