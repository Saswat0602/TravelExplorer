import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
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
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { useTheme } from '../hooks/useThemeColor';
import { cityService } from '../services/cityService';
import { addToSearchHistory, setSearchResults } from '../store/slices/citiesSlice';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { searchResults } = useAppSelector((state: any) => state.cities);

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const results = await cityService.searchCities(query);
      dispatch(setSearchResults(results));
      dispatch(addToSearchHistory(query));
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

  const renderError = () => {
    if (!error) return null;
    
    return (
      <View style={[styles.errorContainer, { backgroundColor: theme.card }]}>
        <Ionicons name="warning" size={24} color="#ff6b6b" />
        <Text style={[styles.errorText, { color: theme.text }]}>{error}</Text>
      </View>
    );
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
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.searchButton, { backgroundColor: theme.primary }]}
          onPress={handleSearch}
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

      <FlatList
        data={searchResults}
        renderItem={renderCityItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.resultsList}
        showsVerticalScrollIndicator={false}
      />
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