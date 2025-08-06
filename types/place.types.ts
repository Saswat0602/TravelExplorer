// Place-related types for the Travel Explorer app

// Basic place interface
export interface Place {
  id: string;
  name: string;
  category: string;
  address: string;
  latitude: number;
  longitude: number;
  rating?: number;
  cityId?: string;
  photos?: string[];
  description?: string;
  openingHours?: string;
  phone?: string;
  website?: string;
  price?: string;
}

// Places state for Redux
export interface PlacesState {
  places: Place[];
  currentPlace: Place | null;
  isLoading: boolean;
  error: string | null;
  selectedCategory: string;
} 