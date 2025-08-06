// UI-related types for the Travel Explorer app

// UI state for Redux
export interface UIState {
  theme: 'light' | 'dark' | 'system';
  isLoading: boolean;
  error: string | null;
}

// Performance metric interface
export interface PerformanceMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata?: Record<string, any>;
}

// Theme colors interface
export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  overlay: string;
} 