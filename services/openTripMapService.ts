import axios from 'axios';
import Constants from 'expo-constants';

const OPEN_TRIP_API_KEY = Constants.expoConfig?.extra?.OPEN_TRIP_API_KEY || process.env.OPEN_TRIP_API_KEY || "5ae2e3f221c38a28845f05b6ee0c01be4df6f0b41c91330736e629b1";

// Cache for places data
const placesCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

export interface OpenTripPlace {
  xid: string;
  name: string;
  dist: number;
  rate: number;
  osm: string;
  wikidata: string;
  kinds: string;
  point: {
    lon: number;
    lat: number;
  };
}

export interface OpenTripPlaceDetails {
  xid: string;
  name: string;
  rate: number;
  osm: string;
  wikidata: string;
  kinds: string;
  point: {
    lon: number;
    lat: number;
  };
  address: {
    city: string;
    state: string;
    country: string;
    postcode: string;
    road: string;
    house_number: string;
  };
  url: string;
  image: string;
  wikipedia: string;
  wikipedia_extracts: {
    title: string;
    text: string;
    html: string;
  };
  preview: {
    source: string;
    height: number;
    width: number;
  };
  otm: string;
  sources: {
    geometry: string;
    attributes: string[];
  };
  bbox: {
    lon_min: number;
    lon_max: number;
    lat_min: number;
    lat_max: number;
  };
}

export const openTripMapService = {
  // Get places within radius of coordinates
  getPlacesByRadius: async (
    latitude: number,
    longitude: number,
    radius: number = 5000,
    limit: number = 20,
    rate: number = 2
  ): Promise<OpenTripPlace[]> => {
    const cacheKey = `places_${latitude}_${longitude}_${radius}_${limit}`;
    
    // Check cache first
    const cached = placesCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log('Using cached places data for:', cacheKey);
      return cached.data;
    }

    try {
      console.log('Fetching places from OpenTripMap API...');
      
      const response = await axios.get(
        'https://api.opentripmap.com/0.1/en/places/radius',
        {
          params: {
            radius,
            lon: longitude,
            lat: latitude,
            rate,
            format: 'json',
            limit,
            apikey: OPEN_TRIP_API_KEY,
          },
        }
      );

      const places = response.data;
      
      // Cache the results
      placesCache.set(cacheKey, {
        data: places,
        timestamp: Date.now(),
      });

      console.log(`Found ${places.length} places near coordinates`);
      return places;
    } catch (error: any) {
      console.error('Error fetching places from OpenTripMap:', error);
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
      }
      throw new Error('Failed to fetch places from OpenTripMap');
    }
  },

  // Get detailed information about a specific place
  getPlaceDetails: async (xid: string): Promise<OpenTripPlaceDetails> => {
    const cacheKey = `place_details_${xid}`;
    
    // Check cache first
    const cached = placesCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log('Using cached place details for:', xid);
      return cached.data;
    }

    try {
      console.log('Fetching place details from OpenTripMap API...');
      
      const response = await axios.get(
        `https://api.opentripmap.com/0.1/en/places/xid/${xid}`,
        {
          params: {
            apikey: OPEN_TRIP_API_KEY,
          },
        }
      );

      const placeDetails = response.data;
      
      // Cache the results
      placesCache.set(cacheKey, {
        data: placeDetails,
        timestamp: Date.now(),
      });

      console.log('Place details fetched successfully:', placeDetails.name);
      return placeDetails;
    } catch (error: any) {
      console.error('Error fetching place details from OpenTripMap:', error);
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
      }
      throw new Error('Failed to fetch place details from OpenTripMap');
    }
  },

  // Get places by city name (geocoding first, then radius search)
  getPlacesByCity: async (
    cityName: string,
    country?: string,
    radius: number = 5000,
    limit: number = 20
  ): Promise<OpenTripPlace[]> => {
    try {
      // First, get coordinates for the city
      const geocodeResponse = await axios.get(
        'https://api.opentripmap.com/0.1/en/places/geocode',
        {
          params: {
            name: cityName,
            country: country,
            format: 'json',
            apikey: OPEN_TRIP_API_KEY,
          },
        }
      );

      if (!geocodeResponse.data.features || geocodeResponse.data.features.length === 0) {
        throw new Error(`City not found: ${cityName}`);
      }

      const coordinates = geocodeResponse.data.features[0].geometry.coordinates;
      const [longitude, latitude] = coordinates;

      // Then get places within radius
      return await openTripMapService.getPlacesByRadius(
        latitude,
        longitude,
        radius,
        limit
      );
    } catch (error: any) {
      console.error('Error getting places by city:', error);
      throw new Error(`Failed to get places for ${cityName}`);
    }
  },

  // Get places by category/kinds
  getPlacesByCategory: async (
    latitude: number,
    longitude: number,
    kinds: string,
    radius: number = 5000,
    limit: number = 20
  ): Promise<OpenTripPlace[]> => {
    try {
      const response = await axios.get(
        'https://api.opentripmap.com/0.1/en/places/radius',
        {
          params: {
            radius,
            lon: longitude,
            lat: latitude,
            kinds,
            format: 'json',
            limit,
            apikey: OPEN_TRIP_API_KEY,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Error fetching places by category:', error);
      throw new Error('Failed to fetch places by category');
    }
  },

  // Clear cache
  clearCache: () => {
    placesCache.clear();
    console.log('OpenTripMap cache cleared');
  },

  // Get cache stats
  getCacheStats: () => {
    return {
      size: placesCache.size,
      keys: Array.from(placesCache.keys()),
    };
  },
}; 