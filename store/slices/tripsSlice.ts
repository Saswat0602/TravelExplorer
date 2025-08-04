import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface TripPlace {
  id: string;
  placeId: string;
  dayNumber: number;
  orderIndex: number;
  notes?: string;
  visitDuration?: number; // in minutes
}

interface Trip {
  id: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  budget?: number;
  status: 'planning' | 'confirmed' | 'completed';
  places: TripPlace[];
  createdAt: string;
  updatedAt: string;
}

interface TripsState {
  trips: Trip[];
  currentTrip: Trip | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: TripsState = {
  trips: [],
  currentTrip: null,
  isLoading: false,
  error: null,
};

const tripsSlice = createSlice({
  name: 'trips',
  initialState,
  reducers: {
    setTrips: (state, action: PayloadAction<Trip[]>) => {
      state.trips = action.payload;
    },
    addTrip: (state, action: PayloadAction<Trip>) => {
      state.trips.push(action.payload);
    },
    updateTrip: (state, action: PayloadAction<Trip>) => {
      const index = state.trips.findIndex(trip => trip.id === action.payload.id);
      if (index !== -1) {
        state.trips[index] = action.payload;
      }
    },
    removeTrip: (state, action: PayloadAction<string>) => {
      state.trips = state.trips.filter(trip => trip.id !== action.payload);
    },
    setCurrentTrip: (state, action: PayloadAction<Trip | null>) => {
      state.currentTrip = action.payload;
    },
    addPlaceToTrip: (state, action: PayloadAction<{ tripId: string; place: TripPlace }>) => {
      const trip = state.trips.find(t => t.id === action.payload.tripId);
      if (trip) {
        trip.places.push(action.payload.place);
        trip.updatedAt = new Date().toISOString();
      }
    },
    removePlaceFromTrip: (state, action: PayloadAction<{ tripId: string; placeId: string }>) => {
      const trip = state.trips.find(t => t.id === action.payload.tripId);
      if (trip) {
        trip.places = trip.places.filter(p => p.id !== action.payload.placeId);
        trip.updatedAt = new Date().toISOString();
      }
    },
    updateTripStatus: (state, action: PayloadAction<{ tripId: string; status: Trip['status'] }>) => {
      const trip = state.trips.find(t => t.id === action.payload.tripId);
      if (trip) {
        trip.status = action.payload.status;
        trip.updatedAt = new Date().toISOString();
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearTrips: (state) => {
      state.trips = [];
      state.currentTrip = null;
    },
  },
});

export const {
  setTrips,
  addTrip,
  updateTrip,
  removeTrip,
  setCurrentTrip,
  addPlaceToTrip,
  removePlaceFromTrip,
  updateTripStatus,
  setLoading,
  setError,
  clearTrips,
} = tripsSlice.actions;

export default tripsSlice.reducer; 