import axios from 'axios';
import Constants from 'expo-constants';

const FOURSQUARE_API_KEY = Constants.expoConfig?.extra?.FOURSQUARE_API_KEY || process.env.FOURSQUARE_API_KEY;

export interface PlaceImage {
  id: string;
  url: string;
  width: number;
  height: number;
  prefix: string;
  suffix: string;
}

export interface CityImages {
  heroImages: string[];
  galleryImages: string[];
  placeImages: { [placeName: string]: string[] };
}

export const imageService = {
  getCityImages: async (cityName: string, country?: string): Promise<CityImages> => {
    const startTime = console.time('Foursquare Image Fetch');
    try {
      if (!FOURSQUARE_API_KEY) {
        console.warn('FOURSQUARE_API_KEY not configured, using fallback images');
        return getFallbackImages(cityName);
      }

      const location = country ? `${cityName}, ${country}` : cityName;
      
      // Get city photos from Foursquare
      const cityPhotos = await getFoursquarePhotos(location, 'city');
      
      // Get landmark photos
      const landmarkPhotos = await getFoursquarePhotos(location, 'landmark');
      
      // Get food photos
      const foodPhotos = await getFoursquarePhotos(location, 'restaurant');

      const heroImages = cityPhotos.slice(0, 5);
      const galleryImages = [...cityPhotos.slice(5, 8), ...landmarkPhotos.slice(0, 4), ...foodPhotos.slice(0, 2)];

      console.timeEnd('Foursquare Image Fetch');
      
      return {
        heroImages,
        galleryImages,
        placeImages: {}
      };

    } catch (error) {
      console.timeEnd('Foursquare Image Fetch');
      console.error('Error fetching images from Foursquare:', error);
      return getFallbackImages(cityName);
    }
  },

  getPlaceImages: async (placeName: string, cityName: string): Promise<string[]> => {
    const startTime = console.time('Foursquare Place Images');
    try {
      if (!FOURSQUARE_API_KEY) {
        return getFallbackPlaceImages();
      }

      const searchQuery = `${placeName} ${cityName}`;
      const photos = await getFoursquarePhotos(searchQuery, 'place');
      
      console.timeEnd('Foursquare Place Images');
      return photos;

    } catch (error) {
      console.timeEnd('Foursquare Place Images');
      console.error('Error fetching place images:', error);
      return getFallbackPlaceImages();
    }
  }
};

const getFoursquarePhotos = async (query: string, category: string): Promise<string[]> => {
  try {
    // First search for places
    const searchResponse = await axios.get(
      'https://api.foursquare.com/v3/places/search',
      {
        params: {
          query: query,
          categories: getCategoryId(category),
          limit: 10,
          sort: 'RATING'
        },
        headers: {
          'Authorization': FOURSQUARE_API_KEY,
          'Accept': 'application/json'
        }
      }
    );

    const places = searchResponse.data.results;
    const photoUrls: string[] = [];

    // Get photos for each place
    for (const place of places.slice(0, 5)) {
      try {
        const photosResponse = await axios.get(
          `https://api.foursquare.com/v3/places/${place.fsq_id}/photos`,
          {
            params: {
              limit: 3,
              sort: 'NEWEST'
            },
            headers: {
              'Authorization': FOURSQUARE_API_KEY,
              'Accept': 'application/json'
            }
          }
        );

        const photos = photosResponse.data.results;
        photos.forEach((photo: any) => {
          const photoUrl = `${photo.prefix}original${photo.suffix}`;
          photoUrls.push(photoUrl);
        });

      } catch (photoError) {
        console.warn('Error fetching photos for place:', place.name);
      }
    }

    return photoUrls;

  } catch (error) {
    console.error('Error in Foursquare search:', error);
    return [];
  }
};

const getCategoryId = (category: string): string => {
  const categories = {
    city: '16032', // Cities
    landmark: '16000', // Landmarks and Outdoors
    restaurant: '13065', // Restaurants
    place: '16000' // General places
  };
  return categories[category as keyof typeof categories] || '16000';
};

const getFallbackImages = (cityName: string): CityImages => {
  const baseUrls = {
    hero: [
      'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&h=800&fit=crop&q=80',
      'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1200&h=800&fit=crop&q=80',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=800&fit=crop&q=80',
      'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1200&h=800&fit=crop&q=80',
      'https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=1200&h=800&fit=crop&q=80'
    ],
    gallery: [
      'https://images.unsplash.com/photo-1448932223592-d1fc686e76ea?w=800&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1465778893808-9b3d1b443be4?w=800&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1520637836862-4d197d17c338?w=800&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1539650116574-75c0c6d88e4b?w=800&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop&q=80',
      'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=800&h=600&fit=crop&q=80'
    ]
  };

  return {
    heroImages: baseUrls.hero,
    galleryImages: baseUrls.gallery,
    placeImages: {}
  };
};

const getFallbackPlaceImages = (): string[] => {
  return [
    'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&h=600&fit=crop&q=80',
    'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&h=600&fit=crop&q=80',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&q=80'
  ];
}; 