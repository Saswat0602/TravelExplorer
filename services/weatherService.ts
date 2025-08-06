import axios from 'axios';
import Constants from 'expo-constants';
import { WeatherData } from '../types';

const WEATHER_API_KEY = Constants.expoConfig?.extra?.WEATHER_API_KEY || process.env.WEATHER_API_KEY;

export const weatherService = {
  getCurrentWeather: async (lat: number, lon: number): Promise<WeatherData> => {
    try {
      const response = await axios.get(
        `https://api.weatherapi.com/v1/current.json`,
        {
          params: {
            key: WEATHER_API_KEY,
            q: `${lat},${lon}`,
            aqi: 'yes', // Include air quality data
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching weather:', error);
      throw new Error('Failed to fetch weather data');
    }
  },

  getWeatherByCity: async (cityName: string): Promise<WeatherData> => {
    try {
      const response = await axios.get(
        `https://api.weatherapi.com/v1/current.json`,
        {
          params: {
            key: WEATHER_API_KEY,
            q: cityName,
            aqi: 'yes',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching weather by city:', error);
      throw new Error('Failed to fetch weather data');
    }
  },

  getForecast: async (lat: number, lon: number, days: number = 7): Promise<any> => {
    try {
      const response = await axios.get(
        `https://api.weatherapi.com/v1/forecast.json`,
        {
          params: {
            key: WEATHER_API_KEY,
            q: `${lat},${lon}`,
            days: days,
            aqi: 'yes',
            alerts: 'yes',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching forecast:', error);
      throw new Error('Failed to fetch forecast data');
    }
  },
}; 