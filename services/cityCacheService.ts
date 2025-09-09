import {
    createOptimizedCityTable,
    generateCitySlug,
    getCityByNameOptimized,
    storeCityData
} from '../database/Repository/cityRepository';
import { City, CityInfo } from '../types';
import { cityService } from './cityService';
import { perplexityService } from './perplexityService';

interface CachedCityData {
  basicInfo: City;
  aiInfo: CityInfo;
  timestamp: number;
  cityId: string;
}

interface CityDetailsResult {
  basicInfo: City;
  aiInfo: CityInfo;
  fromCache: boolean;
}

export class CityCacheService {
  private static instance: CityCacheService;
  private memoryCache = new Map<string, CachedCityData>();
  private readonly CACHE_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

  static getInstance(): CityCacheService {
    if (!CityCacheService.instance) {
      CityCacheService.instance = new CityCacheService();
    }
    return CityCacheService.instance;
  }

  private constructor() {
    // Initialize the optimized city table
    createOptimizedCityTable();
  }

  /**
   * Get city details with caching - checks memory cache first, then database, then API
   */
  async getCityDetails(cityId: string): Promise<CityDetailsResult> {
    console.log('🔍 Getting city details for:', cityId);
    
    // First, try to get basic city info from the API
    const basicInfo = await cityService.getCityDetails(cityId);
    
    // Generate cache key from city name and country
    const cacheKey = this.generateCacheKey(basicInfo.name, basicInfo.country);
    
    // Check memory cache first
    const memoryCached = this.memoryCache.get(cacheKey);
    if (memoryCached && this.isCacheValid(memoryCached.timestamp)) {
      console.log('✅ Using memory cache for:', basicInfo.name);
      return {
        basicInfo: memoryCached.basicInfo,
        aiInfo: memoryCached.aiInfo,
        fromCache: true
      };
    }

    // Check database cache
    const dbCached = await this.getFromDatabaseCache(basicInfo.name, basicInfo.country);
    if (dbCached && this.isCacheValid(dbCached.timestamp)) {
      console.log('✅ Using database cache for:', basicInfo.name);
      
      // Store in memory cache for faster access
      this.memoryCache.set(cacheKey, dbCached);
      
      return {
        basicInfo: dbCached.basicInfo,
        aiInfo: dbCached.aiInfo,
        fromCache: true
      };
    }

    // If not in cache, fetch from AI service
    console.log('🌐 Fetching fresh AI data for:', basicInfo.name);
    const aiInfo = await perplexityService.getCityInfo(basicInfo.name, basicInfo.country);
    
    // Cache the result
    const cachedData: CachedCityData = {
      basicInfo,
      aiInfo,
      timestamp: Date.now(),
      cityId
    };

    // Store in memory cache
    this.memoryCache.set(cacheKey, cachedData);
    
    // Store in database cache
    await this.storeInDatabaseCache(cachedData);

    return {
      basicInfo,
      aiInfo,
      fromCache: false
    };
  }

  /**
   * Get city details by name and country (useful for search results)
   */
  async getCityDetailsByName(cityName: string, country?: string): Promise<CityDetailsResult | null> {
    const cacheKey = this.generateCacheKey(cityName, country);
    
    // Check memory cache first
    const memoryCached = this.memoryCache.get(cacheKey);
    if (memoryCached && this.isCacheValid(memoryCached.timestamp)) {
      console.log('✅ Using memory cache for:', cityName);
      return {
        basicInfo: memoryCached.basicInfo,
        aiInfo: memoryCached.aiInfo,
        fromCache: true
      };
    }

    // Check database cache
    const dbCached = await this.getFromDatabaseCache(cityName, country);
    if (dbCached && this.isCacheValid(dbCached.timestamp)) {
      console.log('✅ Using database cache for:', cityName);
      
      // Store in memory cache for faster access
      this.memoryCache.set(cacheKey, dbCached);
      
      return {
        basicInfo: dbCached.basicInfo,
        aiInfo: dbCached.aiInfo,
        fromCache: true
      };
    }

    return null;
  }

  /**
   * Store city details in cache
   */
  async cacheCityDetails(cityId: string, basicInfo: City, aiInfo: CityInfo): Promise<void> {
    const cacheKey = this.generateCacheKey(basicInfo.name, basicInfo.country);
    
    const cachedData: CachedCityData = {
      basicInfo,
      aiInfo,
      timestamp: Date.now(),
      cityId
    };

    // Store in memory cache
    this.memoryCache.set(cacheKey, cachedData);
    
    // Store in database cache
    await this.storeInDatabaseCache(cachedData);
    
    console.log('💾 Cached city details for:', basicInfo.name);
  }

  /**
   * Clear cache for a specific city
   */
  async clearCityCache(cityName: string, country?: string): Promise<void> {
    const cacheKey = this.generateCacheKey(cityName, country);
    
    // Remove from memory cache
    this.memoryCache.delete(cacheKey);
    
    // Remove from database cache
    const slug = generateCitySlug(cityName, country);
    // Note: We would need to implement a delete method in the repository
    console.log('🗑️ Cleared cache for:', cityName);
  }

  /**
   * Clear all caches
   */
  async clearAllCaches(): Promise<void> {
    this.memoryCache.clear();
    console.log('🗑️ Cleared all memory caches');
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { memoryCacheSize: number; memoryCacheKeys: string[] } {
    return {
      memoryCacheSize: this.memoryCache.size,
      memoryCacheKeys: Array.from(this.memoryCache.keys())
    };
  }

  private generateCacheKey(cityName: string, country?: string): string {
    return country ? `${cityName.toLowerCase()}-${country.toLowerCase()}` : cityName.toLowerCase();
  }

  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.CACHE_DURATION;
  }

  private async getFromDatabaseCache(cityName: string, country?: string): Promise<CachedCityData | null> {
    try {
      const cached = await getCityByNameOptimized(cityName, country);
      if (cached && cached.data) {
        // Check if the cached data has AI info
        if (cached.data.aiInfo && cached.data.timestamp) {
          return {
            basicInfo: cached.data.basicInfo,
            aiInfo: cached.data.aiInfo,
            timestamp: cached.data.timestamp,
            cityId: cached.data.cityId || ''
          };
        }
      }
      return null;
    } catch (error) {
      console.error('Error getting from database cache:', error);
      return null;
    }
  }

  private async storeInDatabaseCache(cachedData: CachedCityData): Promise<void> {
    try {
      const cityData = {
        name: cachedData.basicInfo.name,
        country: cachedData.basicInfo.country,
        latitude: cachedData.basicInfo.latitude,
        longitude: cachedData.basicInfo.longitude,
        population: cachedData.basicInfo.population,
        region: cachedData.basicInfo.region,
        // Store the complete cached data including AI info
        basicInfo: cachedData.basicInfo,
        aiInfo: cachedData.aiInfo,
        timestamp: cachedData.timestamp,
        cityId: cachedData.cityId
      };

      await storeCityData(cityData);
    } catch (error) {
      console.error('Error storing in database cache:', error);
    }
  }
}

// Export singleton instance
export const cityCacheService = CityCacheService.getInstance();
