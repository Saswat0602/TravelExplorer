import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface City {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  population?: number;
  region?: string;
}

interface CitiesState {
  cities: City[];
  searchResults: City[];
  currentCity: City | null;
  isLoading: boolean;
  error: string | null;
  searchHistory: string[];
}

const initialState: CitiesState = {
  cities: [],
  searchResults: [],
  currentCity: null,
  isLoading: false,
  error: null,
  searchHistory: [],
};

const citiesSlice = createSlice({
  name: 'cities',
  initialState,
  reducers: {
    setCities: (state, action: PayloadAction<City[]>) => {
      state.cities = action.payload;
    },
    setSearchResults: (state, action: PayloadAction<City[]>) => {
      state.searchResults = action.payload;
    },
    setCurrentCity: (state, action: PayloadAction<City>) => {
      state.currentCity = action.payload;
    },
    addToSearchHistory: (state, action: PayloadAction<string>) => {
      const query = action.payload;
      if (!state.searchHistory.includes(query)) {
        state.searchHistory.unshift(query);
        if (state.searchHistory.length > 10) {
          state.searchHistory = state.searchHistory.slice(0, 10);
        }
      }
    },
    clearSearchHistory: (state) => {
      state.searchHistory = [];
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
  },
});

export const {
  setCities,
  setSearchResults,
  setCurrentCity,
  addToSearchHistory,
  clearSearchHistory,
  setLoading,
  setError,
  clearSearchResults,
} = citiesSlice.actions;

export default citiesSlice.reducer; 