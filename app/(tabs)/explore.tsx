import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CustomHeader } from '../../components/CustomHeader';
import { databaseService } from '../../database';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useTheme } from '../../hooks/useThemeColor';

export default function ExploreScreen() {
  const router = useRouter();
  const theme = useTheme();
  
  const { user } = useAppSelector((state: any) => state.user);
  const [recentSearches, setRecentSearches] = useState<Array<{id: number, query: string, cityId?: string}>>([]);
  const [loading, setLoading] = useState(false);

  const loadRecentSearches = useCallback(async () => {
    try {
      if (user?.id) {
        setLoading(true);
        const recent = await databaseService.getSearchHistory(user.id);
        // Get unique recent searches with their city IDs
        const uniqueSearches = recent
          .filter((item: any, index: number, self: any[]) => 
            index === self.findIndex((t: any) => t.query === item.query)
          )
          .slice(0, 5) // Limit to 5 for explore page
          .map((item: any) => ({
            id: item.id,
            query: item.query,
            cityId: item.result_city_id
          }));
        setRecentSearches(uniqueSearches);
      }
    } catch (error) {
      console.error('Error loading recent searches:', error);
      // Fallback to empty array if database fails
      setRecentSearches([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id, setLoading, setRecentSearches]);

  // Load recent searches when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadRecentSearches();
    }, [loadRecentSearches])
  );

  const handleRecentSearchPress = (recentSearch: {id: number, query: string, cityId?: string}) => {
    if (recentSearch.cityId) {
      // Navigate directly to city details if we have the city ID
      router.push(`/city/${recentSearch.cityId}` as any);
    } else {
      // Fallback to search if no city ID available
      router.push({
        pathname: '/search' as any,
        params: { initialQuery: recentSearch.query }
      });
    }
  };

  const handleDeleteRecentSearch = async (searchId: number) => {
    try {
      await databaseService.deleteSearchHistoryById(searchId);
      await loadRecentSearches(); // Reload the list
    } catch (error) {
      console.error('Error deleting recent search:', error);
      // Remove from local state if database fails
      setRecentSearches(prev => prev.filter(item => item.id !== searchId));
    }
  };

  const handleClearRecentSearches = async () => {
    try {
      if (user?.id) {
        await databaseService.clearSearchHistory(user.id);
      }
    } catch (error) {
      console.error('Error clearing search history:', error);
      // Continue to clear local state even if database fails
    } finally {
      setRecentSearches([]);
    }
  };

  const renderRecentSearchItem = ({ item }: { item: {id: number, query: string, cityId?: string} }) => (
    <View style={[styles.recentSearchItem, { backgroundColor: theme.card }]}>
      <TouchableOpacity
        style={styles.recentSearchContent}
        onPress={() => handleRecentSearchPress(item)}
        activeOpacity={0.7}
      >
        <Ionicons name="time-outline" size={16} color={theme.textSecondary} />
        <Text style={[styles.recentSearchText, { color: theme.text }]}>{item.query}</Text>
        {item.cityId && (
          <View style={styles.cityIndicator}>
            <Ionicons name="location" size={12} color={theme.primary} />
          </View>
        )}
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => handleDeleteRecentSearch(item.id)}
        style={styles.deleteButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        activeOpacity={0.6}
      >
        <Ionicons name="close-circle" size={20} color="#ff6b6b" />
      </TouchableOpacity>
    </View>
  );

  const renderRecentSearches = () => {
    return (
      <View style={styles.recentSearchesSection}>
        <View style={styles.recentSearchesHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Searches</Text>
          {recentSearches.length > 0 && (
            <TouchableOpacity onPress={handleClearRecentSearches}>
              <Text style={[styles.clearButton, { color: theme.primary }]}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>
        {recentSearches.length === 0 ? (
          <View style={[styles.emptyRecentContainer, { backgroundColor: theme.card }]}>
            <Ionicons name="time-outline" size={32} color={theme.textSecondary} />
            <Text style={[styles.emptyRecentText, { color: theme.textSecondary }]}>
              No recent searches yet
            </Text>
            <Text style={[styles.emptyRecentSubtext, { color: theme.textSecondary }]}>
              Search for cities to see them here
            </Text>
          </View>
        ) : (
          <FlatList
            data={recentSearches}
            renderItem={renderRecentSearchItem}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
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
    </View>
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
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 10,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  recentSearchContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  recentSearchText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
  },
  cityIndicator: {
    marginLeft: 8,
    padding: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(46, 134, 171, 0.1)',
  },
  emptyRecentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  emptyRecentText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 12,
    marginBottom: 4,
  },
  emptyRecentSubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
});
