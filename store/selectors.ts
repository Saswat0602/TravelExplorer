import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../types/redux.types';

// Auth Selectors
export const selectAuth = (state: RootState) => state.auth;
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;
export const selectIsOnboardingComplete = (state: RootState) => state.auth.isOnboardingComplete;
export const selectAuthLoading = (state: RootState) => state.auth.isLoading;
export const selectAuthError = (state: RootState) => state.auth.error;

// User Selectors
export const selectUser = (state: RootState) => state.user.user;
export const selectUserLoading = (state: RootState) => state.user.isLoading;
export const selectUserError = (state: RootState) => state.user.error;

// Cities Selectors
export const selectCities = (state: RootState) => state.cities.cities;
export const selectSearchResults = (state: RootState) => state.cities.searchResults;
export const selectCurrentCity = (state: RootState) => state.cities.currentCity;
export const selectSearchHistory = (state: RootState) => state.cities.searchHistory;
export const selectCitiesLoading = (state: RootState) => state.cities.isLoading;
export const selectCitiesError = (state: RootState) => state.cities.error;

// City Details Selectors
export const selectCityDetails = (state: RootState) => state.cityDetails;
export const selectCityDetailsLoading = (state: RootState) => state.cityDetails.isLoading;
export const selectCityDetailsError = (state: RootState) => state.cityDetails.error;

// Places Selectors
export const selectPlaces = (state: RootState) => state.places.places;
export const selectOpenTripPlaces = (state: RootState) => state.places.openTripPlaces;
export const selectCurrentPlace = (state: RootState) => state.places.currentPlace;
export const selectCurrentOpenTripPlace = (state: RootState) => state.places.currentOpenTripPlace;
export const selectPlacesCategories = (state: RootState) => state.places.categories;
export const selectSelectedCategory = (state: RootState) => state.places.selectedCategory;
export const selectPlacesLoading = (state: RootState) => state.places.isLoading;
export const selectPlacesError = (state: RootState) => state.places.error;

// Trips Selectors
export const selectTrips = (state: RootState) => state.trips.trips;
export const selectCurrentTrip = (state: RootState) => state.trips.currentTrip;
export const selectTripsLoading = (state: RootState) => state.trips.isLoading;
export const selectTripsError = (state: RootState) => state.trips.error;

// Weather Selectors
export const selectWeather = (state: RootState) => state.weather.currentWeather;
export const selectWeatherLoading = (state: RootState) => state.weather.isLoading;
export const selectWeatherError = (state: RootState) => state.weather.error;
export const selectLastWeatherUpdate = (state: RootState) => state.weather.lastUpdated;

// Wishlist Selectors
export const selectWishlistItems = (state: RootState) => state.wishlist.items;
export const selectWishlistCities = (state: RootState) => state.wishlist.cities;
export const selectWishlistLoading = (state: RootState) => state.wishlist.isLoading;
export const selectWishlistError = (state: RootState) => state.wishlist.error;

// UI Selectors
export const selectTheme = (state: RootState) => state.ui.theme;
export const selectUILoading = (state: RootState) => state.ui.isLoading;
export const selectNotifications = (state: RootState) => state.ui.notifications;
export const selectLocationSettings = (state: RootState) => state.ui.location;
export const selectUISearchHistory = (state: RootState) => state.ui.searchHistory;
export const selectRecentSearches = (state: RootState) => state.ui.recentSearches;

// Computed Selectors
export const selectIsLoggedIn = createSelector(
  [selectIsAuthenticated, selectUser],
  (isAuthenticated, user) => isAuthenticated && user !== null
);

export const selectUserDisplayName = createSelector(
  [selectUser],
  (user) => user?.name || 'Traveler'
);

export const selectHasTrips = createSelector(
  [selectTrips],
  (trips) => trips.length > 0
);

export const selectHasWishlistItems = createSelector(
  [selectWishlistItems],
  (items) => items.length > 0
);

export const selectIsDarkMode = createSelector(
  [selectTheme],
  (theme) => theme === 'dark'
);

export const selectIsLoading = createSelector(
  [
    selectAuthLoading,
    selectUserLoading,
    selectCitiesLoading,
    selectPlacesLoading,
    selectTripsLoading,
    selectWeatherLoading,
    selectWishlistLoading,
    selectUILoading
  ],
  (...loadingStates) => loadingStates.some(Boolean)
);

// Error Selectors
export const selectHasErrors = createSelector(
  [
    selectAuthError,
    selectUserError,
    selectCitiesError,
    selectPlacesError,
    selectTripsError,
    selectWeatherError,
    selectWishlistError
  ],
  (...errors) => errors.some(error => error !== null)
);

export const selectAllErrors = createSelector(
  [
    selectAuthError,
    selectUserError,
    selectCitiesError,
    selectPlacesError,
    selectTripsError,
    selectWeatherError,
    selectWishlistError
  ],
  (authError, userError, citiesError, placesError, tripsError, weatherError, wishlistError) => ({
    auth: authError,
    user: userError,
    cities: citiesError,
    places: placesError,
    trips: tripsError,
    weather: weatherError,
    wishlist: wishlistError
  })
); 