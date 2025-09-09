import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { cityCacheService } from '../../services/cityCacheService';
import { City, CityInfo } from '../../types';
import { endTimer, startTimer } from '../../utils/performanceMonitor';

interface CityDetailsState {
  currentCity: CityInfo | null;
  basicCityInfo: City | null;
  loading: boolean;
  error: string | null;
  fromCache: boolean;
}

const initialState: CityDetailsState = {
  currentCity: null,
  basicCityInfo: null,
  loading: false,
  error: null,
  fromCache: false,
};

export const fetchCityDetails = createAsyncThunk(
  'cityDetails/fetchCityDetails',
  async (cityId: string) => {
    startTimer('Total City Details Fetch');
    
    try {
      // Use the caching service which handles both cache checking and API calls
      const result = await cityCacheService.getCityDetails(cityId);
      
      endTimer('Total City Details Fetch', true);
      
      // Log cache hit/miss for debugging
      if (result.fromCache) {
        console.log('✅ City details loaded from cache');
      } else {
        console.log('🌐 City details fetched from API and cached');
      }
      
      return {
        basicInfo: result.basicInfo,
        aiInfo: result.aiInfo,
        fromCache: result.fromCache
      };
      
    } catch (error: any) {
      endTimer('Total City Details Fetch', false, error.message);
      throw error;
    }
  }
);

// New action to load city details from cache only (no API calls)
export const loadCityDetailsFromCache = createAsyncThunk(
  'cityDetails/loadCityDetailsFromCache',
  async (params: { cityName: string; country?: string }) => {
    try {
      const result = await cityCacheService.getCityDetailsByName(params.cityName, params.country);
      if (result) {
        return {
          basicInfo: result.basicInfo,
          aiInfo: result.aiInfo,
          fromCache: result.fromCache
        };
      }
      throw new Error('City not found in cache');
    } catch (error: any) {
      throw error;
    }
  }
);

const cityDetailsSlice = createSlice({
  name: 'cityDetails',
  initialState,
  reducers: {
    clearCityDetails: (state) => {
      state.currentCity = null;
      state.basicCityInfo = null;
      state.error = null;
      state.fromCache = false;
    },

  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCityDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCityDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.basicCityInfo = action.payload.basicInfo;
        state.currentCity = action.payload.aiInfo;
        state.fromCache = action.payload.fromCache;
        state.error = null;
      })
      .addCase(fetchCityDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch city details';
      })
      .addCase(loadCityDetailsFromCache.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadCityDetailsFromCache.fulfilled, (state, action) => {
        state.loading = false;
        state.basicCityInfo = action.payload.basicInfo;
        state.currentCity = action.payload.aiInfo;
        state.fromCache = action.payload.fromCache;
        state.error = null;
      })
      .addCase(loadCityDetailsFromCache.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to load city details from cache';
      });
  },
});

export const { clearCityDetails } = cityDetailsSlice.actions;
export default cityDetailsSlice.reducer; 