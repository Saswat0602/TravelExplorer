import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { City, cityService } from '../../services/cityService';
import { CityInfo, perplexityService } from '../../services/perplexityService';
import { endTimer, startTimer } from '../../utils/performanceMonitor';

interface CityDetailsState {
  currentCity: CityInfo | null;
  basicCityInfo: City | null;
  loading: boolean;
  error: string | null;
}

const initialState: CityDetailsState = {
  currentCity: null,
  basicCityInfo: null,
  loading: false,
  error: null,
};

export const fetchCityDetails = createAsyncThunk(
  'cityDetails/fetchCityDetails',
  async (cityId: string) => {
    startTimer('Total City Details Fetch');
    
    try {
      // First get basic city info
      startTimer('Basic City Info');
      const basicInfo = await cityService.getCityDetails(cityId);
      endTimer('Basic City Info');
      
      // Get AI info only (no images from external API)
      const finalAiInfo = await perplexityService.getCityInfo(basicInfo.name, basicInfo.country);
      endTimer('AI City Info', true);
      
      endTimer('Total City Details Fetch', true);
      
      return {
        basicInfo,
        aiInfo: finalAiInfo
      };
      
    } catch (error: any) {
      endTimer('Total City Details Fetch', false, error.message);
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
        state.error = null;
      })
      .addCase(fetchCityDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch city details';
      });
  },
});

export const { clearCityDetails } = cityDetailsSlice.actions;
export default cityDetailsSlice.reducer; 