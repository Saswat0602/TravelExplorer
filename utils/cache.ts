import AsyncStorage from '@react-native-async-storage/async-storage';

interface CacheItem<T> {
  data: T;
  timestamp: number;
  accessCount: number;
  lastAccessed: number;
}

interface CacheOptions {
  maxSize?: number;
  ttl?: number; // Time to live in milliseconds
  persistent?: boolean;
  namespace?: string;
}

class LRUCache<T = any> {
  private cache = new Map<string, CacheItem<T>>();
  private readonly maxSize: number;
  private readonly ttl: number;
  private readonly persistent: boolean;
  private readonly namespace: string;
  private readonly storageKey: string;

  constructor(options: CacheOptions = {}) {
    this.maxSize = options.maxSize || 100;
    this.ttl = options.ttl || 30 * 60 * 1000; // 30 minutes default
    this.persistent = options.persistent || false;
    this.namespace = options.namespace || 'app_cache';
    this.storageKey = `${this.namespace}_cache_data`;

    if (this.persistent) {
      this.loadFromStorage();
    }
  }

  async set(key: string, data: T): Promise<void> {
    const now = Date.now();
    
    // Remove expired items first
    this.cleanup();

    // If cache is full, remove least recently used item
    if (this.cache.size >= this.maxSize) {
      this.evictLRU();
    }

    const item: CacheItem<T> = {
      data,
      timestamp: now,
      accessCount: 0,
      lastAccessed: now
    };

    this.cache.set(key, item);

    if (this.persistent) {
      await this.saveToStorage();
    }
  }

  get(key: string): T | null {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }

    const now = Date.now();

    // Check if item has expired
    if (now - item.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    // Update access statistics
    item.accessCount++;
    item.lastAccessed = now;

    return item.data;
  }

  has(key: string): boolean {
    const item = this.cache.get(key);
    
    if (!item) {
      return false;
    }

    const now = Date.now();

    // Check if item has expired
    if (now - item.timestamp > this.ttl) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  delete(key: string): boolean {
    const deleted = this.cache.delete(key);
    
    if (deleted && this.persistent) {
      this.saveToStorage();
    }

    return deleted;
  }

  clear(): void {
    this.cache.clear();
    
    if (this.persistent) {
      this.saveToStorage();
    }
  }

  size(): number {
    this.cleanup();
    return this.cache.size;
  }

  keys(): string[] {
    this.cleanup();
    return Array.from(this.cache.keys());
  }

  getStats(): {
    size: number;
    maxSize: number;
    hitRate: number;
    totalAccesses: number;
    oldestItem: number;
    newestItem: number;
  } {
    this.cleanup();
    
    const items = Array.from(this.cache.values());
    const totalAccesses = items.reduce((sum, item) => sum + item.accessCount, 0);
    const timestamps = items.map(item => item.timestamp);
    
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: totalAccesses > 0 ? totalAccesses / this.cache.size : 0,
      totalAccesses,
      oldestItem: timestamps.length > 0 ? Math.min(...timestamps) : 0,
      newestItem: timestamps.length > 0 ? Math.max(...timestamps) : 0
    };
  }

  private evictLRU(): void {
    let lruKey: string | null = null;
    let lruTime = Date.now();

    for (const [key, item] of this.cache.entries()) {
      if (item.lastAccessed < lruTime) {
        lruTime = item.lastAccessed;
        lruKey = key;
      }
    }

    if (lruKey) {
      this.cache.delete(lruKey);
    }
  }

  private cleanup(): void {
    const now = Date.now();
    const expiredKeys: string[] = [];

    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > this.ttl) {
        expiredKeys.push(key);
      }
    }

    expiredKeys.forEach(key => this.cache.delete(key));
  }

  private async saveToStorage(): Promise<void> {
    try {
      const cacheData = Array.from(this.cache.entries());
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Failed to save cache to storage:', error);
    }
  }

  private async loadFromStorage(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(this.storageKey);
      if (stored) {
        const cacheData = JSON.parse(stored);
        this.cache = new Map(cacheData);
        this.cleanup(); // Remove expired items on load
      }
    } catch (error) {
      console.error('Failed to load cache from storage:', error);
    }
  }
}

// Create specialized cache instances
export const apiCache = new LRUCache({
  maxSize: 200,
  ttl: 30 * 60 * 1000, // 30 minutes
  persistent: true,
  namespace: 'api_cache'
});

export const placesCache = new LRUCache({
  maxSize: 100,
  ttl: 60 * 60 * 1000, // 1 hour
  persistent: true,
  namespace: 'places_cache'
});

export const weatherCache = new LRUCache({
  maxSize: 50,
  ttl: 15 * 60 * 1000, // 15 minutes
  persistent: false,
  namespace: 'weather_cache'
});

export const cityCache = new LRUCache({
  maxSize: 100,
  ttl: 24 * 60 * 60 * 1000, // 24 hours
  persistent: true,
  namespace: 'city_cache'
});

// Cache utility functions
export const clearAllCaches = async (): Promise<void> => {
  apiCache.clear();
  placesCache.clear();
  weatherCache.clear();
  cityCache.clear();
  
  // Clear AsyncStorage cache data
  const keys = await AsyncStorage.getAllKeys();
  const cacheKeys = keys.filter(key => key.includes('_cache_data'));
  await AsyncStorage.multiRemove(cacheKeys);
};

export const getCacheStats = () => ({
  api: apiCache.getStats(),
  places: placesCache.getStats(),
  weather: weatherCache.getStats(),
  city: cityCache.getStats()
});

export const preloadCache = async (data: Array<{ key: string; data: any; cacheType: 'api' | 'places' | 'weather' | 'city' }>): Promise<void> => {
  for (const item of data) {
    switch (item.cacheType) {
      case 'api':
        await apiCache.set(item.key, item.data);
        break;
      case 'places':
        await placesCache.set(item.key, item.data);
        break;
      case 'weather':
        await weatherCache.set(item.key, item.data);
        break;
      case 'city':
        await cityCache.set(item.key, item.data);
        break;
    }
  }
}; 