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
  destination: string;
  startLocation: string;
  startDate?: string;
  endDate?: string;
  duration: number;
  people: number;
  budget?: number;
  totalBudget?: number;
  status: 'planning' | 'confirmed' | 'completed';
  preferences?: string;
  interests?: string;
  tripPlanData?: string; // JSON string of TripPlan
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