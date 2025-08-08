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
}; 