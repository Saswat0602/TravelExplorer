import { databaseManager } from './db';
import * as appSettingsRepo from './Repository/appSettingsRepository';
import * as cityRepo from './Repository/cityRepository';
import * as expenseRepo from './Repository/expenseRepository';
import * as placeRepo from './Repository/placeRepository';
import * as searchHistoryRepo from './Repository/searchHistoryRepository';
import * as tripRepo from './Repository/tripRepository';
import * as userRepo from './Repository/userRepository';
import * as weatherRepo from './Repository/weatherRepository';
import * as wishlistRepo from './Repository/wishlistRepository';

export interface DatabaseService {
    init(): Promise<void>;
    createUser(name: string): Promise<number>;
    getUser(): Promise<any>;
    updateUserName(id: number, name: string): Promise<void>;
    saveCity(city: any): Promise<void>;
    getCities(): Promise<any[]>;
    savePlace(place: any): Promise<void>;
    getPlaces(): Promise<any[]>;
    addToWishlist(userId: number, itemType: string, itemId: string, name: string, itemData?: any): Promise<void>;
    getWishlist(userId: number): Promise<any[]>;
    removeFromWishlist(userId: number, itemType: string, itemId: string): Promise<void>;
    checkWishlistItem(userId: number, itemType: string, itemId: string): Promise<boolean>;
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
    deleteSearchHistoryById(historyId: number): Promise<void>;
    saveAppSettings(userId: number, settings: any): Promise<void>;
    getAppSettings(userId: number): Promise<any>;
    // Weather data methods
    saveWeatherData(weatherData: any): Promise<void>;
    getWeatherData(locationKey: string): Promise<any>;
    getWeatherByCoordinates(lat: number, lon: number): Promise<any>;
    getWeatherByCity(cityName: string): Promise<any>;
    updateWeatherData(locationKey: string, weatherData: any): Promise<void>;
    deleteWeatherData(locationKey: string): Promise<void>;
    clearAllData(): Promise<void>;
}

class SQLiteDatabaseService implements DatabaseService {
    async init(): Promise<void> {
        try {
            await databaseManager.initialize('travelexplorer.db');

            // Create all tables using repositories with retry mechanism
            await databaseManager.executeWithRetry(async (db) => {
                await userRepo.createUserTable();
                await cityRepo.createCityTable();
                await placeRepo.createPlaceTable();
                await wishlistRepo.createWishlistTable();
                await tripRepo.createTripTable();
                await tripRepo.createTripPlacesTable();
                await expenseRepo.createExpenseCategoriesTable();
                await expenseRepo.createExpensesTable();
                await expenseRepo.initializeExpenseCategories();
                await searchHistoryRepo.createSearchHistoryTable();
                await appSettingsRepo.createAppSettingsTable();
                await weatherRepo.createWeatherTable();
            });

            console.log('✅ Database initialization completed successfully');
        } catch (error) {
            console.error('❌ Database initialization error:', error);
            throw error;
        }
    }

    async createUser(name: string): Promise<number> {
        return await userRepo.insertUser(name);
    }

    async getUser(): Promise<any> {
        try {
            return await userRepo.getLatestUser();
        } catch (error) {
            console.error('❌ Error getting user:', error);
            return null;
        }
    }

    async updateUserName(id: number, name: string): Promise<void> {
        return await userRepo.updateUserName(id, name);
    }

    async saveCity(city: any): Promise<void> {
        return await cityRepo.insertCity(city);
    }

    async getCities(): Promise<any[]> {
        return await cityRepo.getAllCities();
    }

    async savePlace(place: any): Promise<void> {
        return await placeRepo.insertPlace(place);
    }

    async getPlaces(): Promise<any[]> {
        return await placeRepo.getAllPlaces();
    }

    async addToWishlist(userId: number, itemType: string, itemId: string, name: string, itemData?: any): Promise<void> {
        return await wishlistRepo.addToWishlist(userId, itemType, itemId, name, itemData);
    }

    async addCityToWishlist(userId: number, cityData: any): Promise<void> {
        return await wishlistRepo.addCityToWishlist(userId, cityData);
    }

    async getWishlist(userId: number): Promise<any[]> {
        return await wishlistRepo.getWishlistByUser(userId);
    }

    async getWishlistCities(userId: number): Promise<any[]> {
        return await wishlistRepo.getWishlistCitiesByUser(userId);
    }

    async removeFromWishlist(userId: number, itemType: string, itemId: string): Promise<void> {
        return await wishlistRepo.removeFromWishlist(userId, itemType, itemId);
    }

    async checkWishlistItem(userId: number, itemType: string, itemId: string): Promise<boolean> {
        return await wishlistRepo.checkWishlistItem(userId, itemType, itemId);
    }

    async createTrip(trip: any): Promise<number> {
        return await tripRepo.createTrip(trip);
    }

    async getTrips(userId: number): Promise<any[]> {
        return await tripRepo.getTripsByUser(userId);
    }

    async updateTrip(trip: any): Promise<void> {
        return await tripRepo.updateTrip(trip);
    }

    async deleteTrip(tripId: number): Promise<void> {
        return await tripRepo.deleteTrip(tripId);
    }

    async addPlaceToTrip(tripId: number, placeId: string, dayNumber: number, orderIndex: number): Promise<void> {
        return await tripRepo.addPlaceToTrip(tripId, placeId, dayNumber, orderIndex);
    }

    async getTripPlaces(tripId: number): Promise<any[]> {
        return await tripRepo.getTripPlaces(tripId);
    }

    async saveSearchHistory(userId: number, query: string, resultCityId?: string): Promise<void> {
        return await searchHistoryRepo.saveSearchHistory(userId, query, resultCityId);
    }

    async getSearchHistory(userId: number): Promise<any[]> {
        return await searchHistoryRepo.getSearchHistoryByUser(userId);
    }

    async clearSearchHistory(userId: number): Promise<void> {
        return await searchHistoryRepo.clearUserSearchHistory(userId);
    }

    async deleteSearchHistoryById(historyId: number): Promise<void> {
        return await searchHistoryRepo.deleteSearchHistoryById(historyId);
    }

    async getRecentSearches(userId: number, limit: number = 10): Promise<string[]> {
        try {
            return await searchHistoryRepo.getRecentSearches(userId, limit);
        } catch (error) {
            console.error('❌ Error loading recent searches:', error);
            return [];
        }
    }

    async saveAppSettings(userId: number, settings: any): Promise<void> {
        return await appSettingsRepo.saveAppSettings(userId, settings);
    }

    async getAppSettings(userId: number): Promise<any> {
        return await appSettingsRepo.getAppSettingsByUser(userId);
    }

    // Weather data methods
    async saveWeatherData(weatherData: any): Promise<void> {
        return await weatherRepo.saveWeatherData(weatherData);
    }

    async getWeatherData(locationKey: string): Promise<any> {
        return await weatherRepo.getWeatherData(locationKey);
    }

    async getWeatherByCoordinates(lat: number, lon: number): Promise<any> {
        return await weatherRepo.getWeatherByCoordinates(lat, lon);
    }

    async getWeatherByCity(cityName: string): Promise<any> {
        return await weatherRepo.getWeatherByCity(cityName);
    }

    async updateWeatherData(locationKey: string, weatherData: any): Promise<void> {
        return await weatherRepo.updateWeatherData(locationKey, weatherData);
    }

    async deleteWeatherData(locationKey: string): Promise<void> {
        return await weatherRepo.deleteWeatherData(locationKey);
    }

    async clearAllData(): Promise<void> {
        try {
            await databaseManager.executeWithRetry(async (db) => {
                await userRepo.deleteAllUsers();
                await cityRepo.deleteAllCities();
                await placeRepo.deleteAllPlaces();
                await wishlistRepo.deleteAllWishlistItems();
                await tripRepo.deleteAllTrips();
                await searchHistoryRepo.deleteAllSearchHistory();
                await appSettingsRepo.deleteAllAppSettings();
            });
        } catch (error) {
            console.error('❌ Error clearing database data:', error);
            throw error;
        }
    }

    async closeConnection(): Promise<void> {
        try {
            await databaseManager.close();
        } catch (error) {
            console.error('❌ Error closing database connection:', error);
            throw error;
        }
    }

    getConnectionStats(): { isConnected: boolean; errorCount: number; lastUsed: number } | null {
        return databaseManager.getConnectionStats();
    }
}

export const databaseService = new SQLiteDatabaseService();

// Export all repositories for direct access
export { appSettingsRepo, cityRepo, expenseRepo, placeRepo, searchHistoryRepo, tripRepo, userRepo, wishlistRepo };

// Export databaseManager for direct access
    export { databaseManager };

