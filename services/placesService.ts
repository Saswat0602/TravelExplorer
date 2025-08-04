import axios from 'axios';
import Constants from 'expo-constants';

const FOURSQUARE_API_KEY = Constants.expoConfig?.extra?.FOURSQUARE_API_KEY || process.env.FOURSQUARE_API_KEY;

export interface Place {
  id: string;
  name: string;
  category: string;
  address: string;
  latitude: number;
  longitude: number;
  rating?: number;
  photos?: string[];
  description?: string;
  openingHours?: string;
  phone?: string;
  website?: string;
  price?: string;
}

export const placesService = {
  searchPlaces: async (lat: number, lon: number, category: string = '', radius: number = 5000): Promise<Place[]> => {
    try {
      const response = await axios.get(
        "https://api.foursquare.com/v3/places/search",
        {
          params: {
            ll: `${lat},${lon}`,
            radius: radius,
            limit: 50,
            categories: category || undefined,
            sort: 'RATING',
          },
          headers: {
            Authorization: `Bearer ${FOURSQUARE_API_KEY}`,
            'Accept': 'application/json',
          },
        }
      );
      
      return response.data.results.map((place: any) => ({
        id: place.fsq_id,
        name: place.name,
        category: place.categories?.[0]?.name || 'Unknown',
        address: place.location?.formatted_address || '',
        latitude: place.geocodes?.main?.latitude || 0,
        longitude: place.geocodes?.main?.longitude || 0,
        rating: place.rating,
        photos: place.photos?.map((photo: any) => photo.prefix + '300x300' + photo.suffix) || [],
        description: place.description,
        openingHours: place.hours?.display || '',
        phone: place.tel,
        website: place.website,
        price: place.price?.toString() || '',
      }));
    } catch (error) {
      console.error('Error searching places:', error);
      throw new Error('Failed to search places');
    }
  },

  getPlaceDetails: async (placeId: string): Promise<Place> => {
    try {
      const response = await axios.get(
        `https://api.foursquare.com/v3/places/${placeId}`,
        {
          headers: {
            Authorization: `Bearer ${FOURSQUARE_API_KEY}`,
            'Accept': 'application/json',
          },
        }
      );
      
      const place = response.data;
      return {
        id: place.fsq_id,
        name: place.name,
        category: place.categories?.[0]?.name || 'Unknown',
        address: place.location?.formatted_address || '',
        latitude: place.geocodes?.main?.latitude || 0,
        longitude: place.geocodes?.main?.longitude || 0,
        rating: place.rating,
        photos: place.photos?.map((photo: any) => photo.prefix + '300x300' + photo.suffix) || [],
        description: place.description,
        openingHours: place.hours?.display || '',
        phone: place.tel,
        website: place.website,
        price: place.price?.toString() || '',
      };
    } catch (error) {
      console.error('Error getting place details:', error);
      throw new Error('Failed to get place details');
    }
  },

  getCategories: async (): Promise<string[]> => {
    try {
      const response = await axios.get(
        "https://api.foursquare.com/v3/places/categories",
        {
          headers: {
            Authorization: `Bearer ${FOURSQUARE_API_KEY}`,
            'Accept': 'application/json',
          },
        }
      );
      
      return response.data.categories.map((category: any) => category.name);
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Return default categories if API fails
      return ['restaurants', 'attractions', 'hotels', 'shopping', 'entertainment'];
    }
  },
}; 