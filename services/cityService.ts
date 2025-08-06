import axios from 'axios';
import Constants from 'expo-constants';

const GEODB_API_KEY = Constants.expoConfig?.extra?.GEODB_API_KEY || process.env.GEODB_API_KEY;

export interface City {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  population?: number;
  region?: string;
}

export const cityService = {
  searchCities: async (query: string): Promise<City[]> => {
    const startTime = console.time('City Search API');
    try {
      // Check if API key is configured
      if (!GEODB_API_KEY) {
        throw new Error('GEODB_API_KEY is not configured. Please add your RapidAPI key to the .env file.');
      }

      console.log('Searching cities with query:', query);
      console.log('API Key configured:', !!GEODB_API_KEY);

      const response = await axios.get(
        "https://wft-geo-db.p.rapidapi.com/v1/geo/cities",
        {
          params: { 
            namePrefix: query, 
            limit: 10,
            sort: '-population'
          },
          headers: {
            "X-RapidAPI-Key": GEODB_API_KEY,
            "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com",
          },
        }
      );
      
      console.timeEnd('City Search API');
      
      return response.data.data.map((city: any) => ({
        id: city.id.toString(),
        name: city.city,
        country: city.country,
        latitude: city.latitude,
        longitude: city.longitude,
        population: city.population,
        region: city.region,
      }));
    } catch (error: any) {
      console.timeEnd('City Search API');
      console.error('Error searching cities:', error);
      
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
        
        if (error.response.status === 403) {
          throw new Error('API key is invalid or expired. Please check your RapidAPI key.');
        } else if (error.response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later.');
        } else {
          throw new Error(`API request failed with status ${error.response.status}`);
        }
      } else if (error.request) {
        // The request was made but no response was received
        throw new Error('No response from server. Please check your internet connection.');
      } else {
        // Something happened in setting up the request that triggered an Error
        throw new Error(error.message || 'Failed to search cities');
      }
    }
  },

  getCityDetails: async (cityId: string): Promise<City> => {
    const startTime = console.time('City Details API');
    try {
      // Check if API key is configured
      if (!GEODB_API_KEY) {
        throw new Error('GEODB_API_KEY is not configured. Please add your RapidAPI key to the .env file.');
      }

      const response = await axios.get(
        `https://wft-geo-db.p.rapidapi.com/v1/geo/cities/${cityId}`,
        {
          headers: {
            "X-RapidAPI-Key": GEODB_API_KEY,
            "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com",
          },
        }
      );
      
      console.timeEnd('City Details API');
      
      const city = response.data.data;
      return {
        id: city.id.toString(),
        name: city.city,
        country: city.country,
        latitude: city.latitude,
        longitude: city.longitude,
        population: city.population,
        region: city.region,
      };
    } catch (error: any) {
      console.timeEnd('City Details API');
      console.error('Error getting city details:', error);
      
      if (error.response) {
        if (error.response.status === 403) {
          throw new Error('API key is invalid or expired. Please check your RapidAPI key.');
        } else if (error.response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later.');
        } else {
          throw new Error(`API request failed with status ${error.response.status}`);
        }
      } else if (error.request) {
        throw new Error('No response from server. Please check your internet connection.');
      } else {
        throw new Error(error.message || 'Failed to get city details');
      }
    }
  },
}; 