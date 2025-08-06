// City-related types for the Travel Explorer app

// Basic city interface
export interface City {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  population?: number;
  region?: string;
}

// City data for database storage
export interface CityData {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  population?: number;
  [key: string]: any; // Allow additional properties
}

// Optimized city storage interface
export interface OptimizedCity {
  id: number;
  slug: string;
  name: string;
  country: string;
  data: string; // JSON string
  created_at: string;
  updated_at: string;
}

// Parsed optimized city with JSON data
export interface ParsedOptimizedCity {
  id: number;
  slug: string;
  name: string;
  country: string;
  data: CityData; // Parsed JSON data
  created_at: string;
  updated_at: string;
}

// City information from Perplexity API
export interface CityInfo {
  name: string;
  country: string;
  description: string;
  population?: number;
  timezone?: string;
  currency?: string;
  language?: string;
  attractions?: string[];
  bestTimeToVisit?: string;
  transportation?: string;
  safety?: string;
  costOfLiving?: string;
}

// Cities state for Redux
export interface CitiesState {
  cities: City[];
  searchResults: City[];
  currentCity: City | null;
  isLoading: boolean;
  error: string | null;
  searchHistory: string[];
}

// City details state for Redux
export interface CityDetailsState {
  currentCity: City | null;
  weather: any;
  places: any[];
  isLoading: boolean;
  error: string | null;
} 