import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { OpenTripPlace, OpenTripPlaceDetails } from '../../types/place.types';

interface Place {
  id: string;
  name: string;
  category: string;
  address: string;
  latitude: number;
  longitude: number;
  rating?: number;
  photos?: string[];
  description?: string;
  openingHours?: string;
  phone?: string;
  website?: string;
  price?: string;
}

interface PlacesState {
  places: Place[];
  openTripPlaces: OpenTripPlace[];
  currentPlace: Place | null;
  currentOpenTripPlace: OpenTripPlaceDetails | null;
  isLoading: boolean;
  error: string | null;
  categories: string[];
  selectedCategory: string | null;
}

const initialState: PlacesState = {
  places: [],
  openTripPlaces: [],
  currentPlace: null,
  currentOpenTripPlace: null,
  isLoading: false,
  error: null,
  categories: ['restaurants', 'attractions', 'hotels', 'shopping', 'entertainment'],
  selectedCategory: null,
};

const placesSlice = createSlice({
  name: 'places',
  initialState,
  reducers: {
    setPlaces: (state, action: PayloadAction<Place[]>) => {
      state.places = action.payload;
    },
    setOpenTripPlaces: (state, action: PayloadAction<OpenTripPlace[]>) => {
      state.openTripPlaces = action.payload;
    },
    setCurrentPlace: (state, action: PayloadAction<Place>) => {
      state.currentPlace = action.payload;
    },
    setCurrentOpenTripPlace: (state, action: PayloadAction<OpenTripPlaceDetails>) => {
      state.currentOpenTripPlace = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload;
    },
    addPlace: (state, action: PayloadAction<Place>) => {
      state.places.push(action.payload);
    },
    addOpenTripPlace: (state, action: PayloadAction<OpenTripPlace>) => {
      state.openTripPlaces.push(action.payload);
    },
    updatePlace: (state, action: PayloadAction<Place>) => {
      const index = state.places.findIndex(place => place.id === action.payload.id);
      if (index !== -1) {
        state.places[index] = action.payload;
      }
    },
    removePlace: (state, action: PayloadAction<string>) => {
      state.places = state.places.filter(place => place.id !== action.payload);
    },
    removeOpenTripPlace: (state, action: PayloadAction<string>) => {
      state.openTripPlaces = state.openTripPlaces.filter(place => place.xid !== action.payload);
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearPlaces: (state) => {
      state.places = [];
    },
    clearOpenTripPlaces: (state) => {
      state.openTripPlaces = [];
    },
    clearCurrentPlace: (state) => {
      state.currentPlace = null;
    },
    clearCurrentOpenTripPlace: (state) => {
      state.currentOpenTripPlace = null;
    },
  },
});

export const {
  setPlaces,
  setOpenTripPlaces,
  setCurrentPlace,
  setCurrentOpenTripPlace,
  setSelectedCategory,
  addPlace,
  addOpenTripPlace,
  updatePlace,
  removePlace,
  removeOpenTripPlace,
  setLoading,
  setError,
  clearPlaces,
  clearOpenTripPlaces,
  clearCurrentPlace,
  clearCurrentOpenTripPlace,
} = placesSlice.actions;

export default placesSlice.reducer; 