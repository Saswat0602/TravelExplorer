// Utility-related types for the Travel Explorer app

// Timeout type for setInterval/setTimeout
export type Timeout = ReturnType<typeof setTimeout>;

// Error handling types
export interface ErrorWithMessage {
  message: string;
  [key: string]: any;
}

// Validation types
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// Style types
export interface StyleConfig {
  padding?: number;
  borderRadius?: number;
  backgroundColor?: string;
  borderColor?: string;
  color?: string;
  fontSize?: number;
  minHeight?: number;
  paddingLeft?: number;
  paddingRight?: number;
  paddingVertical?: number;
  textAlignVertical?: 'top' | 'center' | 'bottom';
  [key: string]: any;
}

// AsyncStorage types
export interface AsyncStorageEntry {
  [key: string]: string;
}

// Persist config types
export interface PersistConfig {
  key: string;
  storage: any;
  serialize?: boolean;
  deserialize?: boolean;
  whitelist?: string[];
  blacklist?: string[];
  transforms?: any[];
  [key: string]: any;
}
