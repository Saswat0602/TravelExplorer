import axios from 'axios';
import { cityCache } from '../utils/cache';
import { getApiKey } from '../utils/config';
import { createError, ErrorSeverity } from '../utils/errorHandler';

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
    const cacheKey = `city_search_${query.toLowerCase()}`;
    
    // Check cache first
    const cached = cityCache.get(cacheKey);
    if (cached) {
      console.log('Using cached city search results for:', query);
      console.timeEnd('City Search API');
      return cached;
    }

    try {
      console.log('Searching cities with query:', query);

      const response = await axios.get(
        "https://wft-geo-db.p.rapidapi.com/v1/geo/cities",
        {
          params: { 
            namePrefix: query, 
            limit: 10,
            sort: '-population'
          },
          headers: {
            "X-RapidAPI-Key": getApiKey('GEODB_API_KEY'),
            "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com",
          },
        }
      );
      
      console.timeEnd('City Search API');
      
      const cities = response.data.data.map((city: any) => ({
        id: city.id.toString(),
        name: city.city,
        country: city.country,
        latitude: city.latitude,
        longitude: city.longitude,
        population: city.population,
        region: city.region,
      }));

      // Cache the results
      await cityCache.set(cacheKey, cities);
      
      return cities;
    } catch (error: any) {
      console.timeEnd('City Search API');
      const appError = createError(error, 'CityService.searchCities', ErrorSeverity.MEDIUM);
      throw appError;
    }
  },

  getCityDetails: async (cityId: string): Promise<City> => {
    const startTime = console.time('City Details API');
    const cacheKey = `city_details_${cityId}`;
    
    // Check cache first
    const cached = cityCache.get(cacheKey);
    if (cached) {
      console.log('Using cached city details for:', cityId);
      console.timeEnd('City Details API');
      return cached;
    }

    try {

      const response = await axios.get(
        `https://wft-geo-db.p.rapidapi.com/v1/geo/cities/${cityId}`,
        {
          headers: {
            "X-RapidAPI-Key": getApiKey('GEODB_API_KEY'),
            "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com",
          },
        }
      );
      
      console.timeEnd('City Details API');
      
      const city = response.data.data;
      const cityData = {
        id: city.id.toString(),
        name: city.city,
        country: city.country,
        latitude: city.latitude,
        longitude: city.longitude,
        population: city.population,
        region: city.region,
      };

      // Cache the results
      await cityCache.set(cacheKey, cityData);
      
      return cityData;
    } catch (error: any) {
      console.timeEnd('City Details API');
      const appError = createError(error, 'CityService.getCityDetails', ErrorSeverity.MEDIUM);
      throw appError;
    }
  },
}; 