// Redux Store Types
import { City } from './city.types';
import { OpenTripPlace, OpenTripPlaceDetails, Place } from './place.types';
import { Trip } from './trip.types';
import { User } from './user.types';
import { WeatherData } from './weather.types';
import { WishlistItem } from './wishlist.types';

// Auth State Types
export interface AuthState {
  isAuthenticated: boolean;
  isOnboardingComplete: boolean;
  isLoading: boolean;
  error: string | null;
}

// User State Types
export interface UserState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

// Cities State Types
export interface CitiesState {
  cities: City[];
  searchResults: City[];
  currentCity: City | null;
  searchHistory: string[];
  isLoading: boolean;
  error: string | null;
}

// City Details State Types
export interface CityDetailsState {
  currentCity: City | null;
  weather: WeatherData | null;
  places: Place[];
  isLoading: boolean;
  error: string | null;
}

// Places State Types
export interface PlacesState {
  places: Place[];
  openTripPlaces: OpenTripPlace[];
  currentPlace: Place | null;
  currentOpenTripPlace: OpenTripPlaceDetails | null;
  isLoading: boolean;
  error: string | null;
  categories: string[];
  selectedCategory: string | null;
}

// Trips State Types
export interface TripsState {
  trips: Trip[];
  currentTrip: Trip | null;
  isLoading: boolean;
  error: string | null;
}

// Weather State Types
export interface WeatherState {
  currentWeather: WeatherData | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

// Wishlist State Types
export interface WishlistState {
  items: WishlistItem[];
  cities: any[]; // TODO: Define proper city type
  isLoading: boolean;
  error: string | null;
}

// UI State Types
export interface UIState {
  theme: 'light' | 'dark' | 'system';
  isLoading: boolean;
  notifications: {
    enabled: boolean;
    sound: boolean;
    vibration: boolean;
  };
  location: {
    enabled: boolean;
    permission: 'not-requested' | 'granted' | 'denied';
  };
  searchHistory: string[];
  recentSearches: string[];
}

// Root State Type
export interface RootState {
  auth: AuthState;
  user: UserState;
  cities: CitiesState;
  cityDetails: CityDetailsState;
  weather: WeatherState;
  places: PlacesState;
  wishlist: WishlistState;
  trips: TripsState;
  ui: UIState;
}

// Action Types
export interface Action<T = any> {
  type: string;
  payload?: T;
}

// Async Action Types
export interface AsyncAction<T = any> {
  pending: string;
  fulfilled: string;
  rejected: string;
  payload?: T;
}

// Selector Types
export type AppSelector<T> = (state: RootState) => T;

// Dispatch Types
export type AppDispatch = (action: Action) => void;

// Thunk Types
export interface ThunkAction<R, S, E, A extends Action> {
  (dispatch: AppDispatch, getState: () => S, extraArgument: E): R;
}

// Typed Hooks
export interface TypedHooks {
  useAppDispatch: () => AppDispatch;
  useAppSelector: <T>(selector: AppSelector<T>) => T;
} 