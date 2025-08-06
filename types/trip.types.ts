// Trip-related types for the Travel Explorer app

// Trip place interface
export interface TripPlace {
  id: string;
  placeId: string;
  dayNumber: number;
  orderIndex: number;
  notes?: string;
  visitDuration?: number; // in minutes
}

// Trip interface
export interface Trip {
  id: number;
  userId: number;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  budget?: number;
  status: 'planning' | 'confirmed' | 'completed';
  createdAt: string;
  updatedAt: string;
  places?: TripPlace[];
}

// Trips state for Redux
export interface TripsState {
  trips: Trip[];
  currentTrip: Trip | null;
  isLoading: boolean;
  error: string | null;
} 