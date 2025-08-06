// Database-related types for the Travel Explorer app

// Database service interface
export interface DatabaseService {
  init(): Promise<void>;
  createUser(name: string): Promise<number>;
  getUser(): Promise<any>;
  updateUserName(id: number, name: string): Promise<void>;
  saveCity(city: any): Promise<void>;
  getCities(): Promise<any[]>;
  savePlace(place: any): Promise<void>;
  getPlaces(): Promise<any[]>;
  addToWishlist(userId: number, itemType: string, itemId: string, name: string): Promise<void>;
  getWishlist(userId: number): Promise<any[]>;
  removeFromWishlist(userId: number, itemType: string, itemId: string): Promise<void>;
  createTrip(trip: any): Promise<number>;
  getTrips(userId: number): Promise<any[]>;
  updateTrip(trip: any): Promise<void>;
  deleteTrip(tripId: number): Promise<void>;
  addPlaceToTrip(tripId: number, placeId: string, dayNumber: number, orderIndex: number): Promise<void>;
  getTripPlaces(tripId: number): Promise<any[]>;
  saveSearchHistory(userId: number, query: string, resultCityId?: string): Promise<void>;
  getSearchHistory(userId: number): Promise<any[]>;
  getRecentSearches(userId: number, limit?: number): Promise<string[]>;
  clearSearchHistory(userId: number): Promise<void>;
  saveAppSettings(userId: number, settings: any): Promise<void>;
  getAppSettings(userId: number): Promise<any>;
  clearAllData(): Promise<void>;
}

// App settings interface
export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
  locationEnabled: boolean;
  language: string;
  currency: string;
  units: 'metric' | 'imperial';
} 