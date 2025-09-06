// Comprehensive input validation utilities

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
  message?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  value?: any;
}

export interface FieldValidation {
  [fieldName: string]: ValidationRule[];
}

// Common validation patterns
export const PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[\d\s\-\(\)]{10,}$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  USERNAME: /^[a-zA-Z0-9_]{3,20}$/,
  URL: /^https?:\/\/.+/,
  DATE: /^\d{4}-\d{2}-\d{2}$/,
  TIME: /^\d{2}:\d{2}$/,
  ZIP_CODE: /^\d{5}(-\d{4})?$/,
  CREDIT_CARD: /^\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}$/,
};

// Common validation messages
export const MESSAGES = {
  REQUIRED: 'This field is required',
  EMAIL: 'Please enter a valid email address',
  PHONE: 'Please enter a valid phone number',
  PASSWORD: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character',
  USERNAME: 'Username must be 3-20 characters (letters, numbers, underscore only)',
  URL: 'Please enter a valid URL',
  MIN_LENGTH: (min: number) => `Must be at least ${min} characters`,
  MAX_LENGTH: (max: number) => `Must be no more than ${max} characters`,
  PATTERN: 'Invalid format',
  CUSTOM: 'Invalid value',
};

class Validator {
  // Validate a single field
  validateField(value: any, rules: ValidationRule[]): ValidationResult {
    const errors: string[] = [];

    for (const rule of rules) {
      // Required validation
      if (rule.required && (!value || value.toString().trim() === '')) {
        errors.push(rule.message || MESSAGES.REQUIRED);
        continue;
      }

      // Skip other validations if value is empty and not required
      if (!value || value.toString().trim() === '') {
        continue;
      }

      const stringValue = value.toString().trim();

      // Min length validation
      if (rule.minLength && stringValue.length < rule.minLength) {
        errors.push(rule.message || MESSAGES.MIN_LENGTH(rule.minLength));
      }

      // Max length validation
      if (rule.maxLength && stringValue.length > rule.maxLength) {
        errors.push(rule.message || MESSAGES.MAX_LENGTH(rule.maxLength));
      }

      // Pattern validation
      if (rule.pattern && !rule.pattern.test(stringValue)) {
        errors.push(rule.message || MESSAGES.PATTERN);
      }

      // Custom validation
      if (rule.custom) {
        const customResult = rule.custom(value);
        if (customResult !== true) {
          errors.push(typeof customResult === 'string' ? customResult : (rule.message || MESSAGES.CUSTOM));
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      value: value,
    };
  }

  // Validate multiple fields
  validateForm(data: any, fieldValidations: FieldValidation): { [fieldName: string]: ValidationResult } {
    const results: { [fieldName: string]: ValidationResult } = {};

    for (const [fieldName, rules] of Object.entries(fieldValidations)) {
      results[fieldName] = this.validateField(data[fieldName], rules);
    }

    return results;
  }

  // Check if entire form is valid
  isFormValid(results: { [fieldName: string]: ValidationResult }): boolean {
    return Object.values(results).every(result => result.isValid);
  }

  // Get all errors from form validation
  getAllErrors(results: { [fieldName: string]: ValidationResult }): string[] {
    const allErrors: string[] = [];
    Object.values(results).forEach(result => {
      allErrors.push(...result.errors);
    });
    return allErrors;
  }

  // Sanitize input
  sanitizeInput(value: string): string {
    if (typeof value !== 'string') return '';
    
    return value
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  // Validate email
  validateEmail(email: string): ValidationResult {
    return this.validateField(email, [
      { required: true, message: MESSAGES.REQUIRED },
      { pattern: PATTERNS.EMAIL, message: MESSAGES.EMAIL },
    ]);
  }

  // Validate password
  validatePassword(password: string): ValidationResult {
    return this.validateField(password, [
      { required: true, message: MESSAGES.REQUIRED },
      { minLength: 8, message: MESSAGES.MIN_LENGTH(8) },
      { pattern: PATTERNS.PASSWORD, message: MESSAGES.PASSWORD },
    ]);
  }

  // Validate phone number
  validatePhone(phone: string): ValidationResult {
    return this.validateField(phone, [
      { required: true, message: MESSAGES.REQUIRED },
      { pattern: PATTERNS.PHONE, message: MESSAGES.PHONE },
    ]);
  }

  // Validate username
  validateUsername(username: string): ValidationResult {
    return this.validateField(username, [
      { required: true, message: MESSAGES.REQUIRED },
      { minLength: 3, message: MESSAGES.MIN_LENGTH(3) },
      { maxLength: 20, message: MESSAGES.MAX_LENGTH(20) },
      { pattern: PATTERNS.USERNAME, message: MESSAGES.USERNAME },
    ]);
  }

  // Validate URL
  validateUrl(url: string): ValidationResult {
    return this.validateField(url, [
      { required: true, message: MESSAGES.REQUIRED },
      { pattern: PATTERNS.URL, message: MESSAGES.URL },
    ]);
  }

  // Validate date
  validateDate(date: string): ValidationResult {
    return this.validateField(date, [
      { required: true, message: MESSAGES.REQUIRED },
      { pattern: PATTERNS.DATE, message: 'Please enter a valid date (YYYY-MM-DD)' },
      {
        custom: (value) => {
          const dateObj = new Date(value);
          return !isNaN(dateObj.getTime()) && dateObj > new Date('1900-01-01');
        },
        message: 'Please enter a valid date',
      },
    ]);
  }

  // Validate number range
  validateNumberRange(value: number, min: number, max: number): ValidationResult {
    return this.validateField(value, [
      { required: true, message: MESSAGES.REQUIRED },
      {
        custom: (val) => {
          const num = Number(val);
          return !isNaN(num) && num >= min && num <= max;
        },
        message: `Value must be between ${min} and ${max}`,
      },
    ]);
  }

  // Validate required fields
  validateRequired(value: any, fieldName: string): ValidationResult {
    return this.validateField(value, [
      { required: true, message: `${fieldName} is required` },
    ]);
  }
}

// Create singleton instance
export const validator = new Validator();

// Convenience functions
export const validateField = (value: any, rules: ValidationRule[]) => 
  validator.validateField(value, rules);

export const validateForm = (data: any, fieldValidations: FieldValidation) => 
  validator.validateForm(data, fieldValidations);

export const isFormValid = (results: { [fieldName: string]: ValidationResult }) => 
  validator.isFormValid(results);

export const getAllErrors = (results: { [fieldName: string]: ValidationResult }) => 
  validator.getAllErrors(results);

export const sanitizeInput = (value: string) => 
  validator.sanitizeInput(value);

// Predefined validation schemas
export const VALIDATION_SCHEMAS = {
  USER_PROFILE: {
    username: [
      { required: true, message: 'Username is required' },
      { minLength: 3, maxLength: 20, pattern: PATTERNS.USERNAME },
    ],
    email: [
      { required: true, pattern: PATTERNS.EMAIL },
    ],
    firstName: [
      { required: true, minLength: 2, maxLength: 50 },
    ],
    lastName: [
      { required: true, minLength: 2, maxLength: 50 },
    ],
    phone: [
      { pattern: PATTERNS.PHONE },
    ],
  },
  
  TRIP_CREATION: {
    title: [
      { required: true, minLength: 3, maxLength: 100 },
    ],
    description: [
      { maxLength: 500 },
    ],
    startDate: [
      { required: true, pattern: PATTERNS.DATE },
    ],
    endDate: [
      { required: true, pattern: PATTERNS.DATE },
    ],
    budget: [
      {
        custom: (value: any) => {
          const num = Number(value);
          return !isNaN(num) && num >= 0;
        },
        message: 'Budget must be a positive number',
      },
    ],
  },
  
  SEARCH: {
    query: [
      { required: true, minLength: 2, maxLength: 100 },
    ],
    location: [
      { maxLength: 100 },
    ],
  },
}; 