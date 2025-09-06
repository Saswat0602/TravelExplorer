import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { 
  ActivityIndicator, 
  Dimensions, 
  FlatList, 
  Image, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View 
} from 'react-native';
import { CustomHeader } from '../../components/CustomHeader';
import { databaseService } from '../../database';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useTheme } from '../../hooks/useThemeColor';

const { width } = Dimensions.get('window');

export default function WishlistScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAppSelector((state: any) => state.user);
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadWishlist = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      const items = await databaseService.getWishlist(user.id);
      setWishlistItems(items);
    } catch (error) {
      console.error('Error loading wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadWishlist();
    }, [user?.id])
  );

  const handleItemPress = (item: any) => {
    if (item.item_type === 'city' && item.data) {
      // Navigate to city details with the stored city data
      router.push({
        pathname: `/city/${item.item_id}` as any,
        params: { cityData: JSON.stringify(item.data) }
      });
    } else if (item.item_type === 'place' && item.data) {
      // Navigate to place details
      router.push({
        pathname: `/place/${item.item_id}` as any,
        params: { placeData: JSON.stringify(item.data) }
      });
    }
  };

  const handleRemoveFromWishlist = async (item: any) => {
    if (!user?.id) return;
    
    try {
      await databaseService.removeFromWishlist(user.id, item.item_type, item.item_id);
      // Reload wishlist
      await loadWishlist();
    } catch (error) {
      console.error('Error removing from wishlist:', error);
    }
  };

  const renderWishlistItem = ({ item }: { item: any }) => {
    const cityData = item.data;
    const isCity = item.item_type === 'city';
    
    return (
      <TouchableOpacity 
        style={[styles.wishlistItem, { backgroundColor: theme.card }]}
        onPress={() => handleItemPress(item)}
      >
        {/* City Image */}
        {isCity && cityData && (
          <View style={styles.cityImageContainer}>
            <Image
              source={{
                uri: cityData.heroImages?.[0] || 
                     cityData.imageUrls?.[0] || 
                     'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=300&fit=crop&q=80'
              }}
              style={styles.cityImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.3)']}
              style={styles.imageGradient}
            />
            <View style={styles.favoriteBadge}>
              <Ionicons name="heart" size={16} color="#FF6B6B" />
            </View>
          </View>
        )}
        
        <View style={styles.itemContent}>
          <View style={styles.itemInfo}>
            <Text style={[styles.itemName, { color: theme.text }]} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={[styles.itemType, { color: theme.textSecondary }]}>
              {isCity ? 'City' : 'Place'}
            </Text>
            {isCity && cityData && (
              <View style={styles.cityDetails}>
                <View style={styles.cityDetailRow}>
                  <Ionicons name="location" size={14} color={theme.textSecondary} />
                  <Text style={[styles.cityCountry, { color: theme.textSecondary }]}>
                    {cityData.country}
                  </Text>
                </View>
                {cityData.population && (
                  <View style={styles.cityDetailRow}>
                    <Ionicons name="people" size={14} color={theme.textSecondary} />
                    <Text style={[styles.cityPopulation, { color: theme.textSecondary }]}>
                      {(cityData.population / 1000000).toFixed(1)}M people
                    </Text>
                  </View>
                )}
                {cityData.weatherInfo?.bestWeatherMonths && (
                  <View style={styles.cityDetailRow}>
                    <Ionicons name="sunny" size={14} color={theme.textSecondary} />
                    <Text style={[styles.bestTime, { color: theme.textSecondary }]}>
                      Best time: {cityData.weatherInfo.bestWeatherMonths[0]}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
          
          <View style={styles.itemActions}>
            <TouchableOpacity 
              onPress={() => handleRemoveFromWishlist(item)}
              style={styles.removeButton}
            >
              <Ionicons name="close-circle" size={20} color={theme.error} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="heart-outline" size={48} color={theme.textSecondary} />
      <Text style={[styles.emptyStateText, { color: theme.textSecondary }]}>
        Your wishlist is empty
      </Text>
      <Text style={[styles.emptyStateSubtext, { color: theme.textSecondary }]}>
        Start exploring cities and places to add them to your wishlist
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <CustomHeader title="Wishlist" />
      <FlatList
        data={wishlistItems}
        renderItem={renderWishlistItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={loadWishlist}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    padding: 16,
  },
  wishlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemType: {
    fontSize: 14,
    marginBottom: 4,
  },
  cityDetails: {
    marginTop: 4,
  },
  cityCountry: {
    fontSize: 12,
    marginBottom: 2,
  },
  cityPopulation: {
    fontSize: 12,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  removeButton: {
    padding: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
}); 