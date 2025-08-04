import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  theme: 'light' | 'dark' | 'system';
  isLoading: boolean;
  notifications: {
    enabled: boolean;
    sound: boolean;
    vibration: boolean;
  };
  location: {
    enabled: boolean;
    permission: 'granted' | 'denied' | 'not-requested';
  };
  searchHistory: string[];
  recentSearches: string[];
}

const initialState: UIState = {
  theme: 'system',
  isLoading: false,
  notifications: {
    enabled: true,
    sound: true,
    vibration: true,
  },
  location: {
    enabled: true,
    permission: 'not-requested',
  },
  searchHistory: [],
  recentSearches: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<'light' | 'dark' | 'system'>) => {
      state.theme = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setNotificationSettings: (state, action: PayloadAction<Partial<UIState['notifications']>>) => {
      state.notifications = { ...state.notifications, ...action.payload };
    },
    setLocationSettings: (state, action: PayloadAction<Partial<UIState['location']>>) => {
      state.location = { ...state.location, ...action.payload };
    },
    addToSearchHistory: (state, action: PayloadAction<string>) => {
      const query = action.payload.trim();
      if (query && !state.searchHistory.includes(query)) {
        state.searchHistory.unshift(query);
        if (state.searchHistory.length > 20) {
          state.searchHistory = state.searchHistory.slice(0, 20);
        }
      }
    },
    addToRecentSearches: (state, action: PayloadAction<string>) => {
      const query = action.payload.trim();
      if (query && !state.recentSearches.includes(query)) {
        state.recentSearches.unshift(query);
        if (state.recentSearches.length > 10) {
          state.recentSearches = state.recentSearches.slice(0, 10);
        }
      }
    },
    clearSearchHistory: (state) => {
      state.searchHistory = [];
    },
    clearRecentSearches: (state) => {
      state.recentSearches = [];
    },
    removeFromSearchHistory: (state, action: PayloadAction<string>) => {
      state.searchHistory = state.searchHistory.filter(query => query !== action.payload);
    },
    removeFromRecentSearches: (state, action: PayloadAction<string>) => {
      state.recentSearches = state.recentSearches.filter(query => query !== action.payload);
    },
  },
});

export const {
  setTheme,
  setLoading,
  setNotificationSettings,
  setLocationSettings,
  addToSearchHistory,
  addToRecentSearches,
  clearSearchHistory,
  clearRecentSearches,
  removeFromSearchHistory,
  removeFromRecentSearches,
} = uiSlice.actions;

export default uiSlice.reducer; 