// Weather-related types for the Travel Explorer app

// Weather condition interface (WeatherAPI.com)
export interface WeatherCondition {
  text: string;
  icon: string;
  code: number;
}

// Weather location interface (WeatherAPI.com)
export interface WeatherLocation {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  localtime: string;
}

// Current weather interface (WeatherAPI.com)
export interface WeatherCurrent {
  temp_c: number;
  temp_f: number;
  feelslike_c: number;
  feelslike_f: number;
  humidity: number;
  pressure_mb: number;
  wind_kph: number;
  wind_mph: number;
  uv: number;
  condition: WeatherCondition;
  air_quality?: {
    'us-epa-index': number;
    pm2_5: number;
    pm10: number;
    o3: number;
  };
}

export interface WeatherDay {
  maxtemp_c: number;
  maxtemp_f: number;
  mintemp_c: number;
  mintemp_f: number;
  avghumidity: number;
  maxwind_kph: number;
  totalprecip_mm: number;
  avgvis_km: number;
  uv: number;
  condition: WeatherCondition;
  daily_chance_of_rain: number;
}

export interface WeatherAstro {
  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;
}

export interface WeatherForecastDay {
  date: string;
  day: WeatherDay;
  astro: WeatherAstro;
}

export interface WeatherForecast {
  forecastday: WeatherForecastDay[];
}

export interface WeatherData {
  location: WeatherLocation;
  current: WeatherCurrent;
  forecast: WeatherForecast;
}

export interface WeatherForecastProps {
  weatherData: WeatherData | null;
  title?: string;
    showAQI?: boolean;
  onRefresh?: () => void;
  loading?: boolean;
}

// City Weather Card Props
export interface CityWeatherCardProps {
  weatherData?: WeatherData;
  loading?: boolean;
  onPress?: () => void;
  cityName?: string;
}

// Weather state for Redux
export interface WeatherState {
  currentWeather: WeatherData | null;
  isLoading: boolean;
  error: string | null;
} 