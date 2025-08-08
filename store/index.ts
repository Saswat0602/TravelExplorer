import { combineReducers, configureStore } from '@reduxjs/toolkit';

import authReducer from './slices/authSlice';
import citiesReducer from './slices/citiesSlice';
import cityDetailsReducer from './slices/cityDetailsSlice';
import placesReducer from './slices/placesSlice';
import tripsReducer from './slices/tripsSlice';
import uiReducer from './slices/uiSlice';
import userReducer from './slices/userSlice';
import weatherReducer from './slices/weatherSlice';
import wishlistReducer from './slices/wishlistSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  user: userReducer,
  cities: citiesReducer,
  cityDetails: cityDetailsReducer,
  weather: weatherReducer,
  places: placesReducer,
  wishlist: wishlistReducer,
  trips: tripsReducer,
  ui: uiReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [],
      },
    }),
  devTools: __DEV__,
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type StoreRootState = ReturnType<typeof store.getState>;
export type StoreAppDispatch = typeof store.dispatch;

// Export the types for use in other files
export type { AppDispatch, RootState } from '../types/redux.types';

