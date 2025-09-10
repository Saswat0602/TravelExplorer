import { cityCacheService } from '../services/cityCacheService';

/**
 * Utility functions for managing city cache
 */
export const cityCacheUtils = {
  /**
   * Clear cache for a specific city
   */
  clearCityCache: async (cityName: string, country?: string) => {
    try {
      await cityCacheService.clearCityCache(cityName, country);
      console.log(`✅ Cache cleared for ${cityName}${country ? `, ${country}` : ''}`);
    } catch (error) {
      console.error('❌ Error clearing city cache:', error);
    }
  },

  /**
   * Clear all caches
   */
  clearAllCaches: async () => {
    try {
      await cityCacheService.clearAllCaches();
      console.log('✅ All city caches cleared');
    } catch (error) {
      console.error('❌ Error clearing all caches:', error);
    }
  },

  /**
   * Get cache statistics
   */
  getCacheStats: () => {
    try {
      const stats = cityCacheService.getCacheStats();
      console.log('📊 Cache Statistics:', stats);
      return stats;
    } catch (error) {
      console.error('❌ Error getting cache stats:', error);
      return null;
    }
  },

  /**
   * Test cache functionality
   */
  testCache: async (cityName: string, country?: string) => {
    try {
      console.log('🧪 Testing cache for:', cityName);
      
      // First call - should hit API
      console.log('First call - should hit API...');
      const start1 = Date.now();
      const result1 = await cityCacheService.getCityDetailsByName(cityName, country);
      const time1 = Date.now() - start1;
      console.log(`First call took ${time1}ms, from cache: ${result1?.fromCache}`);
      
      // Second call - should hit cache
      console.log('Second call - should hit cache...');
      const start2 = Date.now();
      const result2 = await cityCacheService.getCityDetailsByName(cityName, country);
      const time2 = Date.now() - start2;
      console.log(`Second call took ${time2}ms, from cache: ${result2?.fromCache}`);
      
      console.log(`🚀 Cache speedup: ${time1 > 0 ? Math.round((time1 - time2) / time1 * 100) : 0}%`);
      
      return { result1, result2, time1, time2 };
    } catch (error) {
      console.error('❌ Error testing cache:', error);
      return null;
    }
  }
};
