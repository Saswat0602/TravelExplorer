import { createSlice, PayloadAction } from '@reduxjs/toolkit';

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
  currentPlace: Place | null;
  isLoading: boolean;
  error: string | null;
  categories: string[];
  selectedCategory: string | null;
}

const initialState: PlacesState = {
  places: [],
  currentPlace: null,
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
    setCurrentPlace: (state, action: PayloadAction<Place>) => {
      state.currentPlace = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload;
    },
    addPlace: (state, action: PayloadAction<Place>) => {
      state.places.push(action.payload);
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
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearPlaces: (state) => {
      state.places = [];
    },
    clearCurrentPlace: (state) => {
      state.currentPlace = null;
    },
  },
});

export const {
  setPlaces,
  setCurrentPlace,
  setSelectedCategory,
  addPlace,
  updatePlace,
  removePlace,
  setLoading,
  setError,
  clearPlaces,
  clearCurrentPlace,
} = placesSlice.actions;

export default placesSlice.reducer; 