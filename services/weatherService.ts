import axios from 'axios';
import { WeatherData } from '../types';
import { weatherCache } from '../utils/cache';
import { getApiKey } from '../utils/config';
import { createError, ErrorSeverity } from '../utils/errorHandler';

export const weatherService = {
  getCurrentWeather: async (lat: number, lon: number): Promise<WeatherData> => {
    const cacheKey = `weather_${lat}_${lon}`;
    
    // Check cache first
    const cached = weatherCache.get(cacheKey);
    if (cached) {
      console.log('Using cached weather data for:', cacheKey);
      return cached;
    }

    try {
      const response = await axios.get(
        `https://api.weatherapi.com/v1/current.json`,
        {
          params: {
            key: getApiKey('WEATHER_API_KEY'),
            q: `${lat},${lon}`,
            aqi: 'yes', // Include air quality data
          },
        }
      );
      
      const weatherData = response.data;
      
      // Cache the results
      await weatherCache.set(cacheKey, weatherData);
      
      return weatherData;
    } catch (error) {
      const appError = createError(error, 'WeatherService.getCurrentWeather', ErrorSeverity.MEDIUM);
      throw appError;
    }
  },

  getWeatherByCity: async (cityName: string): Promise<WeatherData> => {
    const cacheKey = `weather_city_${cityName}`;
    
    // Check cache first
    const cached = weatherCache.get(cacheKey);
    if (cached) {
      console.log('Using cached weather data for city:', cityName);
      return cached;
    }

    try {
      const response = await axios.get(
        `https://api.weatherapi.com/v1/current.json`,
        {
          params: {
            key: getApiKey('WEATHER_API_KEY'),
            q: cityName,
            aqi: 'yes',
          },
        }
      );
      
      const weatherData = response.data;
      
      // Cache the results
      await weatherCache.set(cacheKey, weatherData);
      
      return weatherData;
    } catch (error) {
      const appError = createError(error, 'WeatherService.getWeatherByCity', ErrorSeverity.MEDIUM);
      throw appError;
    }
  },

  getForecast: async (lat: number, lon: number, days: number = 7): Promise<any> => {
    const cacheKey = `forecast_${lat}_${lon}_${days}`;
    
    // Check cache first
    const cached = weatherCache.get(cacheKey);
    if (cached) {
      console.log('Using cached forecast data for:', cacheKey);
      return cached;
    }

    try {
      const response = await axios.get(
        `https://api.weatherapi.com/v1/forecast.json`,
        {
          params: {
            key: getApiKey('WEATHER_API_KEY'),
            q: `${lat},${lon}`,
            days: days,
            aqi: 'yes',
            alerts: 'yes',
          },
        }
      );
      
      const forecastData = response.data;
      
      // Cache the results
      await weatherCache.set(cacheKey, forecastData);
      
      return forecastData;
    } catch (error) {
      const appError = createError(error, 'WeatherService.getForecast', ErrorSeverity.MEDIUM);
      throw appError;
    }
  },

  // Get 3-day forecast with AQI - using exact URL format as requested
  getThreeDayForecast: async (lat: number, lon: number): Promise<any> => {
    const cacheKey = `forecast_3day_${lat}_${lon}`;
    
    // Check cache first
    const cached = weatherCache.get(cacheKey);
    if (cached) {
      console.log('Using cached 3-day forecast data for:', cacheKey);
      return cached;
    }

    try {
      const response = await axios.get(
        `https://api.weatherapi.com/v1/forecast.json`,
        {
          params: {
            key: getApiKey('WEATHER_API_KEY'),
            q: `${lat},${lon}`,
            days: 3,
            aqi: 'yes',
            alerts: 'yes',
          },
        }
      );
      
      const forecastData = response.data;
      
      // Cache the results for 30 minutes
      await weatherCache.set(cacheKey, forecastData);
      
      return forecastData;
    } catch (error) {
      const appError = createError(error, 'WeatherService.getThreeDayForecast', ErrorSeverity.MEDIUM);
      throw appError;
    }
  },

  // Get weather by city name with 3-day forecast and AQI
  getCityWeatherWithForecast: async (cityName: string): Promise<any> => {
    const cacheKey = `city_weather_forecast_${cityName}`;
    
    // Check cache first
    const cached = weatherCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const apiKey = getApiKey('WEATHER_API_KEY');
      
      const url = `https://api.weatherapi.com/v1/forecast.json`;
      const params = {
        key: apiKey,
        q: cityName,
        days: 3,
        aqi: 'yes',
        alerts: 'yes',
      };
      
      const response = await axios.get(url, { params });
      
      const weatherData = response.data;
      
      // Cache the results for 30 minutes
      await weatherCache.set(cacheKey, weatherData);
      
      return weatherData;
    } catch (error: any) {
      const appError = createError(error, 'WeatherService.getCityWeatherWithForecast', ErrorSeverity.MEDIUM);
      throw appError;
    }
  },

  // Get weather for place coordinates with 3-day forecast
  getPlaceWeather: async (lat: number, lon: number): Promise<any> => {
    const cacheKey = `place_weather_${lat}_${lon}`;
    
    // Check cache first
    const cached = weatherCache.get(cacheKey);
    if (cached) {
      console.log('Using cached place weather data for:', cacheKey);
      return cached;
    }

    try {
      const response = await axios.get(
        `https://api.weatherapi.com/v1/forecast.json`,
        {
          params: {
            key: getApiKey('WEATHER_API_KEY'),
            q: `${lat},${lon}`,
            days: 3,
            aqi: 'yes',
            alerts: 'yes',
          },
        }
      );
      
      const weatherData = response.data;
      
      // Cache the results for 30 minutes
      await weatherCache.set(cacheKey, weatherData);
      
      return weatherData;
    } catch (error) {
      const appError = createError(error, 'WeatherService.getPlaceWeather', ErrorSeverity.MEDIUM);
      throw appError;
    }
  },

  // Direct API call with hardcoded key as fallback
  getCityWeatherDirect: async (cityName: string): Promise<any> => {
    try {
      const url = `https://api.weatherapi.com/v1/forecast.json?key=5f36ffd2267949c1b4654200240604&q=${encodeURIComponent(cityName)}&days=3&aqi=yes&alerts=yes`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Direct API failed: ${response.status} ${response.statusText}`);
      }
      
      const weatherData = await response.json();
      
      return weatherData;
    } catch (error: any) {
      throw error;
    }
  },
}; 