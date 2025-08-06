// User-related types for the Travel Explorer app

// User interface
export interface User {
  id: number;
  name: string;
  email?: string;
  createdAt: string;
  updatedAt: string;
}

// User state for Redux
export interface UserState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

// Auth state for Redux
export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
} 