import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { City, cityService } from '../../services/cityService';
import { CityInfo, perplexityService } from '../../services/perplexityService';

interface CityDetailsState {
  currentCity: CityInfo | null;
  basicCityInfo: City | null;
  loading: boolean;
  error: string | null;
  imageLoading: boolean;
}

const initialState: CityDetailsState = {
  currentCity: null,
  basicCityInfo: null,
  loading: false,
  error: null,
  imageLoading: false,
};

export const fetchCityDetails = createAsyncThunk(
  'cityDetails/fetchCityDetails',
  async (cityId: string) => {
    // First get basic city info
    const basicInfo = await cityService.getCityDetails(cityId);
    
    // Then get AI-generated details
    const aiInfo = await perplexityService.getCityInfo(basicInfo.name, basicInfo.country);
    
    return {
      basicInfo,
      aiInfo
    };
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
    setImageLoading: (state, action: PayloadAction<boolean>) => {
      state.imageLoading = action.payload;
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

export const { clearCityDetails, setImageLoading } = cityDetailsSlice.actions;
export default cityDetailsSlice.reducer; 