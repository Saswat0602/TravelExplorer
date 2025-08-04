import axios from 'axios';
import Constants from 'expo-constants';

const WEATHER_API_KEY = Constants.expoConfig?.extra?.WEATHER_API_KEY || process.env.WEATHER_API_KEY;

export interface WeatherCondition {
  text: string;
  icon: string;
  code: number;
}

export interface WeatherLocation {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  tz_id: string;
  localtime_epoch: number;
  localtime: string;
}

export interface CurrentWeather {
  last_updated_epoch: number;
  last_updated: string;
  temp_c: number;
  temp_f: number;
  is_day: number;
  condition: WeatherCondition;
  wind_mph: number;
  wind_kph: number;
  wind_degree: number;
  wind_dir: string;
  pressure_mb: number;
  pressure_in: number;
  precip_mm: number;
  precip_in: number;
  humidity: number;
  cloud: number;
  feelslike_c: number;
  feelslike_f: number;
  vis_km: number;
  vis_miles: number;
  uv: number;
  gust_mph: number;
  gust_kph: number;
  air_quality?: {
    co: number;
    no2: number;
    o3: number;
    so2: number;
    pm2_5: number;
    pm10: number;
    'us-epa-index': number;
    'gb-defra-index': number;
  };
}

export interface WeatherData {
  location: WeatherLocation;
  current: CurrentWeather;
}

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