import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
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
  const [query, setQuery] = useState(params.initialQuery as string || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showRecentSearches, setShowRecentSearches] = useState(false);
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { searchResults } = useAppSelector((state: any) => state.cities);
  const { user } = useAppSelector((state: any) => state.user);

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

  const loadRecentSearches = async () => {
    try {
      if (user?.id) {
        const recent = await databaseService.getRecentSearches(user.id, 10);
        setRecentSearches(recent);
      }
    } catch (error) {
      console.error('Error loading recent searches:', error);
    }
  };

  const handleSearch = async (searchQuery?: string) => {
    const searchTerm = searchQuery || query;
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    setError(null);
    setShowRecentSearches(false);
    
    try {
      const results = await cityService.searchCities(searchTerm);
      dispatch(setSearchResults(results));
      dispatch(addToSearchHistory(searchTerm));
      
      // Save to database
      if (user?.id) {
        await databaseService.saveSearchHistory(user.id, searchTerm);
      }
    } catch (error: any) {
      console.error('Search error:', error);
      setError(error.message || 'Failed to search cities');
      
      // Show alert for API key issues
      if (error.message?.includes('API key')) {
        Alert.alert(
          'API Configuration Error',
          'Please configure your RapidAPI key. Create a .env file in your project root and add:\n\nGEODB_API_KEY=your_rapidapi_key_here\n\nGet your key from: https://rapidapi.com/wirefreethought/api/geodb-cities',
          [{ text: 'OK' }]
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRecentSearchPress = (recentQuery: string) => {
    setQuery(recentQuery);
    handleSearch(recentQuery);
  };

  const handleClearRecentSearches = async () => {
    try {
      if (user?.id) {
        await databaseService.clearSearchHistory(user.id);
        setRecentSearches([]);
        dispatch(clearSearchResults());
        // Reload recent searches after clearing
        await loadRecentSearches();
      }
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  };

  const handleCityPress = (city: any) => {
    router.push(`/city/${city.id}` as any);
  };

  const renderCityItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.cityItem, { backgroundColor: theme.card }]}
      onPress={() => handleCityPress(item)}
    >
      <View style={styles.cityInfo}>
        <Text style={[styles.cityName, { color: theme.text }]}>{item.name}</Text>
        <Text style={[styles.cityCountry, { color: theme.textSecondary }]}>{item.country}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
    </TouchableOpacity>
  );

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
    if (!showRecentSearches || recentSearches.length === 0) return null;
    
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
          keyExtractor={(item) => item}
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
    
    return null;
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
                dispatch(clearSearchResults());
              }
            }}
            onFocus={() => {
              if (query.length === 0 && recentSearches.length > 0) {
                setShowRecentSearches(true);
              }
            }}
            onSubmitEditing={() => handleSearch()}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => {
              setQuery('');
              setShowRecentSearches(recentSearches.length > 0);
              dispatch(clearSearchResults());
            }}>
              <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.searchButton, { backgroundColor: theme.primary }]}
          onPress={() => handleSearch()}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={theme.background} />
          ) : (
            <Text style={[styles.searchButtonText, { color: theme.background }]}>Search</Text>
          )}
        </TouchableOpacity>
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
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  searchButton: {
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: '600',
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
  resultsList: {
    paddingHorizontal: 20,
  },
  cityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 10,
  },
  cityInfo: {
    flex: 1,
  },
  cityName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cityCountry: {
    fontSize: 14,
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
}); 