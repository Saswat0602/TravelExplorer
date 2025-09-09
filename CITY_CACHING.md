# City Data Caching System

## Overview

The TravelExplorer app now includes a comprehensive city data caching system that stores both basic city information and AI-generated details in SQLite database to avoid repeated API calls and improve performance.

## How It Works

### 1. **Multi-Level Caching**
- **Memory Cache**: Fast in-memory storage for recently accessed cities
- **Database Cache**: Persistent SQLite storage for long-term caching
- **API Fallback**: Fetches fresh data when cache is empty or expired

### 2. **Cache Flow**
```
User visits city → Check memory cache → Check database cache → Fetch from API → Store in both caches
```

### 3. **Cache Duration**
- **Memory Cache**: Session-based (cleared when app restarts)
- **Database Cache**: 7 days (configurable)
- **Automatic Cleanup**: Expired entries are automatically ignored

## Key Components

### 1. **CityCacheService** (`services/cityCacheService.ts`)
- Singleton service managing all caching operations
- Handles both basic city info and AI-generated details
- Provides cache statistics and management functions

### 2. **Updated CityDetailsSlice** (`store/slices/cityDetailsSlice.ts`)
- Modified to use caching service instead of direct API calls
- Tracks cache status (`fromCache` flag)
- Provides cache-only loading option

### 3. **Cache Management UI** (`app/settings.tsx`)
- View cache statistics
- Clear cache manually
- Monitor cached cities

## Benefits

### ✅ **Performance Improvements**
- **Instant Loading**: Cached cities load immediately
- **Reduced API Calls**: Saves bandwidth and API quota
- **Better UX**: No loading spinners for cached data

### ✅ **Offline Capability**
- Cities can be viewed offline if previously cached
- Graceful degradation when network is unavailable

### ✅ **Cost Savings**
- Reduces Perplexity API calls (expensive AI service)
- Minimizes GeoDB API usage

## Usage Examples

### 1. **Automatic Caching**
```typescript
// When user visits a city, caching happens automatically
dispatch(fetchCityDetails(cityId));
// First visit: API call + cache storage
// Subsequent visits: Instant load from cache
```

### 2. **Cache-Only Loading**
```typescript
// Load only from cache (no API calls)
dispatch(loadCityDetailsFromCache({ 
  cityName: 'Paris', 
  country: 'France' 
}));
```

### 3. **Cache Management**
```typescript
import { cityCacheUtils } from '../utils/cityCacheUtils';

// Clear specific city cache
await cityCacheUtils.clearCityCache('Paris', 'France');

// Clear all caches
await cityCacheUtils.clearAllCaches();

// Get cache statistics
const stats = cityCacheUtils.getCacheStats();
```

## Cache Indicators

### 1. **Visual Indicators**
- Green "Cached" badge on city pages when data is loaded from cache
- Console logs showing cache hits/misses
- Performance timing information

### 2. **Settings Screen**
- View number of cached cities
- See which cities are currently cached
- Clear cache manually if needed

## Database Schema

### **cities_optimized** Table
```sql
CREATE TABLE cities_optimized (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,           -- Generated from city name + country
    name TEXT NOT NULL,
    country TEXT NOT NULL,
    data TEXT NOT NULL,                  -- JSON containing all city data
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### **Stored Data Structure**
```json
{
  "name": "Paris",
  "country": "France",
  "latitude": 48.8566,
  "longitude": 2.3522,
  "population": 2161000,
  "basicInfo": { /* Basic city data */ },
  "aiInfo": { /* AI-generated travel info */ },
  "timestamp": 1703123456789,
  "cityId": "12345"
}
```

## Configuration

### **Cache Duration**
```typescript
// In cityCacheService.ts
private readonly CACHE_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days
```

### **Cache Key Generation**
```typescript
// Format: "cityname-countryname" (lowercase)
"paris-france"
"new-york-united-states"
"tokyo-japan"
```

## Troubleshooting

### **Cache Not Working**
1. Check if `cities_optimized` table exists
2. Verify database permissions
3. Check console logs for cache operations

### **Stale Data**
1. Clear cache manually from Settings
2. Wait for automatic expiration (7 days)
3. Force refresh by clearing specific city cache

### **Performance Issues**
1. Monitor cache statistics
2. Clear old cache entries
3. Check memory usage

## Future Enhancements

- [ ] Cache compression for large datasets
- [ ] Background cache refresh
- [ ] Cache analytics and insights
- [ ] Selective cache clearing by date
- [ ] Cache sharing between users
- [ ] Offline-first architecture

## Testing

Use the built-in cache testing utility:
```typescript
import { cityCacheUtils } from '../utils/cityCacheUtils';

// Test cache performance
const results = await cityCacheUtils.testCache('Paris', 'France');
console.log(`Cache speedup: ${results.time1 - results.time2}ms`);
```
