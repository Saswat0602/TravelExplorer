import axios from 'axios';
import { WeatherData } from '../types';
import { weatherCache } from '../utils/cache';
import { getApiKey } from '../utils/config';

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
      console.error('Error fetching weather:', error);
      throw new Error('Failed to fetch weather data');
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
      console.error('Error fetching weather by city:', error);
      throw new Error('Failed to fetch weather data');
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
      console.error('Error fetching forecast:', error);
      throw new Error('Failed to fetch forecast data');
    }
  },
}; 