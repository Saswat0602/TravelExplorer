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
  imageUrl?: string;
  priceLevel?: string;
  types?: string;
  distance?: number;
  isFavorite?: boolean;
  visitCount?: number;
  lastVisited?: string;
  createdAt?: string;
  updatedAt?: string;
}

// OpenTripMap place interface
export interface OpenTripPlace {
  xid: string;
  name: string;
  dist: number;
  rate: number;
  osm: string;
  wikidata: string;
  kinds: string;
  point: {
    lon: number;
    lat: number;
  };
  image?: string; // Add missing image property
}

// OpenTripMap place details interface
export interface OpenTripPlaceDetails {
  xid: string;
  name: string;
  rate: number;
  osm: string;
  wikidata: string;
  kinds: string;
  point: {
    lon: number;
    lat: number;
  };
  address: {
    city: string;
    state: string;
    country: string;
    postcode: string;
    road: string;
    house_number: string;
  };
  url: string;
  image: string;
  wikipedia: string;
  wikipedia_extracts: {
    title: string;
    text: string;
    html: string;
  };
  preview: {
    source: string;
    height: number;
    width: number;
  };
  otm: string;
  sources: {
    geometry: string;
    attributes: string[];
  };
  bbox: {
    lon_min: number;
    lon_max: number;
    lat_min: number;
    lat_max: number;
  };
}

// Places state for Redux
export interface PlacesState {
  places: Place[];
  openTripPlaces: OpenTripPlace[];
  currentPlace: Place | null;
  currentOpenTripPlace: OpenTripPlaceDetails | null;
  isLoading: boolean;
  error: string | null;
  selectedCategory: string;
} 