import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  isAuthenticated: boolean;
  isOnboardingComplete: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  isOnboardingComplete: false,
  isLoading: true, // Start with loading true to prevent showing onboarding immediately
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setOnboardingComplete: (state) => {
      state.isOnboardingComplete = true;
    },
    setAuthenticated: (state, action: PayloadAction<boolean>) => {
      state.isAuthenticated = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.isOnboardingComplete = false;
    },
  },
});

export const {
  setOnboardingComplete,
  setAuthenticated,
  setLoading,
  setError,
  logout,
} = authSlice.actions;

export default authSlice.reducer;
