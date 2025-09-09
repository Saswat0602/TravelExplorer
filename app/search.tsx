import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { databaseService } from '../database';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { useTheme } from '../hooks/useThemeColor';
import { cityService } from '../services/cityService';
import { addToSearchHistory, clearSearchResults, setSearchResults } from '../store/slices/citiesSlice';

export default function SearchScreen() {
  const params = useLocalSearchParams();
  const [query, setQuery] = useState(typeof params.initialQuery === 'string' ? params.initialQuery : '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<Array<{id: number, query: string, cityId?: string}>>([]);
  const [showRecentSearches, setShowRecentSearches] = useState(false);
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { searchResults } = useAppSelector((state: any) => state.cities);
  const { user } = useAppSelector((state: any) => state.user);
  
  // Debounce timer ref
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const DEBOUNCE_DELAY = 500; // 500ms delay
  const MIN_SEARCH_LENGTH = 3; // Minimum characters to trigger search

  // Load recent searches when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadRecentSearches();
    }, [])
  );

  // Handle initial query from params
  useEffect(() => {
    if (params.initialQuery && !loading) {
      handleSearch(params.initialQuery as string);
    }
  }, [params.initialQuery]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  const loadRecentSearches = async () => {
    try {
      if (user?.id) {
        const recent = await databaseService.getSearchHistory(user.id);
        console.log('Raw recent searches from DB:', recent);
        // Get unique recent searches with their city IDs
        const uniqueSearches = recent
          .filter((item: any, index: number, self: any[]) => 
            index === self.findIndex((t: any) => t.query === item.query)
          )
          .slice(0, 10)
          .map((item: any) => ({
            id: item.id,
            query: item.query,
            cityId: item.result_city_id
          }));
        console.log('Processed recent searches:', uniqueSearches);
        setRecentSearches(uniqueSearches);
      }
    } catch (error) {
      console.error('Error loading recent searches:', error);
      // Fallback to empty array if database fails
      setRecentSearches([]);
    }
  };

  // Debounced search function
  const debouncedSearch = useCallback((searchTerm: string) => {
    // Clear existing timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    
    // Set new timer
    debounceTimer.current = setTimeout(async () => {
      if (searchTerm.trim().length >= MIN_SEARCH_LENGTH) {
        await performSearch(searchTerm);
      } else if (searchTerm.trim().length === 0) {
        // Clear results when search is empty
        dispatch(clearSearchResults());
        setError(null);
        setShowRecentSearches(recentSearches.length > 0);
      }
    }, DEBOUNCE_DELAY);
  }, [recentSearches.length]);

  // Actual search function
  const performSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    setError(null);
    setShowRecentSearches(false);
    
    try {
      const results = await cityService.searchCities(searchTerm);
      dispatch(setSearchResults(results));
      dispatch(addToSearchHistory(searchTerm));
      
      // Save to database with first result's city ID if available
      if (user?.id) {
        try {
          const firstCityId = results.length > 0 ? results[0].id : undefined;
          await databaseService.saveSearchHistory(user.id, searchTerm, firstCityId);
        } catch (dbError) {
          console.error('Error saving search history:', dbError);
          // Continue without saving to database if it fails
        }
      }
    } catch (error: any) {
      console.error('Search error:', error);
      // More user-friendly error messages
      let errorMessage = 'Failed to search cities';
      if (error.message?.includes('API key')) {
        errorMessage = 'API configuration error. Please check your settings.';
        Alert.alert(
          'API Configuration Error',
          'Please configure your RapidAPI key. Create a .env file in your project root and add:\n\nGEODB_API_KEY=your_rapidapi_key_here\n\nGet your key from: https://rapidapi.com/wirefreethought/api/geodb-cities',
          [{ text: 'OK' }]
        );
      } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
        errorMessage = 'No internet connection. Please check your network.';
      } else if (error.message?.includes('404') || error.message?.includes('not found')) {
        errorMessage = 'No cities found. Try a different search term.';
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (searchQuery?: string) => {
    const searchTerm = searchQuery || query;
    if (!searchTerm.trim()) return;
    
    // Clear debounce timer for immediate search
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    
    await performSearch(searchTerm);
  };

  const handleRecentSearchPress = (recentSearch: {id: number, query: string, cityId?: string}) => {
    if (recentSearch.cityId) {
      // Navigate directly to city details if we have the city ID
      console.log('Navigating to city details:', recentSearch.cityId);
      router.push(`/city/${recentSearch.cityId}` as any);
    } else {
      // Fallback to search if no city ID available
      console.log('Searching for city:', recentSearch.query);
      setQuery(recentSearch.query);
      setShowRecentSearches(false);
      handleSearch(recentSearch.query);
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
      dispatch(clearSearchResults());
    }
  };

  const handleCityPress = (city: any) => {
    router.push(`/city/${city.id}` as any);
  };

  const renderCityItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.cityItem, { backgroundColor: theme.card }]}
      onPress={() => handleCityPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.cityInfo}>
        <Text style={[styles.cityName, { color: theme.text }]}>{item.name}</Text>
        <View style={styles.cityDetails}>
          <Text style={[styles.cityCountry, { color: theme.textSecondary }]}>
            {item.country}
          </Text>
          {item.region && (
            <Text style={[styles.cityRegion, { color: theme.textSecondary }]}>
              • {item.region}
            </Text>
          )}
        </View>
        {item.population && (
          <Text style={[styles.cityPopulation, { color: theme.textSecondary }]}>
            Population: {item.population.toLocaleString()}
          </Text>
        )}
      </View>
      <View style={styles.cityAction}>
        <Ionicons name="location-outline" size={16} color={theme.primary} />
        <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
      </View>
    </TouchableOpacity>
  );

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
    if (!showRecentSearches) return null;
    
    if (recentSearches.length === 0) {
      return (
        <View style={styles.recentSearchesContainer}>
          <View style={styles.recentSearchesHeader}>
            <Text style={[styles.recentSearchesTitle, { color: theme.text }]}>Recent Searches</Text>
          </View>
          <View style={[styles.emptyRecentContainer, { backgroundColor: theme.card }]}>
            <Ionicons name="time-outline" size={32} color={theme.textSecondary} />
            <Text style={[styles.emptyRecentText, { color: theme.textSecondary }]}>
              No recent searches yet
            </Text>
            <Text style={[styles.emptyRecentSubtext, { color: theme.textSecondary }]}>
              Search for cities to see them here
            </Text>
          </View>
        </View>
      );
    }
    
    return (
      <View style={styles.recentSearchesContainer}>
        <View style={styles.recentSearchesHeader}>
          <Text style={[styles.recentSearchesTitle, { color: theme.text }]}>Recent Searches</Text>
          <TouchableOpacity onPress={handleClearRecentSearches}>
            <Text style={[styles.clearButton, { color: theme.primary }]}>Clear All</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={recentSearches}
          renderItem={renderRecentSearchItem}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
        />
      </View>
    );
  };

  const renderError = () => {
    if (!error) return null;
    
    return (
      <View style={[styles.errorContainer, { backgroundColor: theme.card }]}>
        <Ionicons name="warning" size={24} color="#ff6b6b" />
        <Text style={[styles.errorText, { color: theme.text }]}>{error}</Text>
      </View>
    );
  };

  const renderNoResults = () => {
    if (query.length >= MIN_SEARCH_LENGTH && searchResults.length === 0 && !loading) {
      return (
        <View style={[styles.noResultsContainer, { backgroundColor: theme.card }]}>
          <Ionicons name="search-outline" size={48} color={theme.textSecondary} />
          <Text style={[styles.noResultsTitle, { color: theme.text }]}>No cities found</Text>
          <Text style={[styles.noResultsText, { color: theme.textSecondary }]}>
            Try searching with a different city name or check your spelling
          </Text>
        </View>
      );
    }
    return null;
  };

  const renderContent = () => {
    if (showRecentSearches && recentSearches.length > 0) {
      return renderRecentSearches();
    }
    
    if (searchResults.length > 0) {
      return (
        <FlatList
          data={searchResults}
          renderItem={renderCityItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.resultsList}
          showsVerticalScrollIndicator={false}
        />
      );
    }
    
    return renderNoResults();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Search Cities</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={[styles.searchInputContainer, { backgroundColor: theme.card }]}>
          <Ionicons name="search" size={20} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Enter city name..."
            placeholderTextColor={theme.textSecondary}
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              setShowRecentSearches(text.length === 0 && recentSearches.length > 0);
              
              if (text.length > 0) {
                setShowRecentSearches(false);
                // Trigger debounced search
                debouncedSearch(text);
              } else {
                // Clear results and show recent searches when empty
                dispatch(clearSearchResults());
                setError(null);
                setShowRecentSearches(recentSearches.length > 0);
              }
            }}
            onFocus={() => {
              if (query.length === 0 && recentSearches.length > 0) {
                setShowRecentSearches(true);
              }
            }}
            onSubmitEditing={() => handleSearch()}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="words"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => {
              setQuery('');
              setShowRecentSearches(recentSearches.length > 0);
              dispatch(clearSearchResults());
              setError(null);
              // Clear any pending debounced search
              if (debounceTimer.current) {
                clearTimeout(debounceTimer.current);
              }
            }}>
              <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          )}
          {loading && (
            <ActivityIndicator 
              size="small" 
              color={theme.primary} 
              style={{ marginLeft: 10 }}
            />
          )}
        </View>
      </View>

      {renderError()}
      {renderContent()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    marginRight: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  recentSearchesContainer: {
    paddingHorizontal: 20,
  },
  recentSearchesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  recentSearchesTitle: {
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
  resultsList: {
    paddingHorizontal: 20,
  },
  cityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cityInfo: {
    flex: 1,
  },
  cityName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
  },
  cityDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  cityCountry: {
    fontSize: 14,
    fontWeight: '500',
  },
  cityRegion: {
    fontSize: 14,
    marginLeft: 4,
  },
  cityPopulation: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  cityAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
  },
  errorText: {
    marginLeft: 12,
    fontSize: 14,
    flex: 1,
  },
  noResultsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
    marginHorizontal: 20,
    borderRadius: 12,
  },
  noResultsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  noResultsText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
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