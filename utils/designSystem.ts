// Comprehensive design system for consistent styling

export interface Spacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
}

export interface Typography {
  h1: {
    fontSize: number;
    fontWeight: string;
    lineHeight: number;
  };
  h2: {
    fontSize: number;
    fontWeight: string;
    lineHeight: number;
  };
  h3: {
    fontSize: number;
    fontWeight: string;
    lineHeight: number;
  };
  h4: {
    fontSize: number;
    fontWeight: string;
    lineHeight: number;
  };
  body: {
    fontSize: number;
    fontWeight: string;
    lineHeight: number;
  };
  bodySmall: {
    fontSize: number;
    fontWeight: string;
    lineHeight: number;
  };
  caption: {
    fontSize: number;
    fontWeight: string;
    lineHeight: number;
  };
  button: {
    fontSize: number;
    fontWeight: string;
    lineHeight: number;
  };
}

export interface BorderRadius {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  round: number;
}

export interface Shadows {
  sm: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  md: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  lg: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
}

export interface DesignTokens {
  spacing: Spacing;
  typography: Typography;
  borderRadius: BorderRadius;
  shadows: Shadows;
}

// Design tokens
export const SPACING: Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const TYPOGRAPHY: Typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
  },
  h2: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
  },
  h3: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
  },
  h4: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  body: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },
  button: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
};

export const BORDER_RADIUS: BorderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  round: 50,
};

export const SHADOWS: Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
};

export const DESIGN_TOKENS: DesignTokens = {
  spacing: SPACING,
  typography: TYPOGRAPHY,
  borderRadius: BORDER_RADIUS,
  shadows: SHADOWS,
};

// Utility functions for consistent styling
export const createSpacing = (size: keyof Spacing) => SPACING[size];

export const createTypography = (variant: keyof Typography) => TYPOGRAPHY[variant];

export const createBorderRadius = (size: keyof BorderRadius) => BORDER_RADIUS[size];

export const createShadow = (size: keyof Shadows) => SHADOWS[size];

// Common style patterns
export const COMMON_STYLES = {
  // Card styles
  card: {
    backgroundColor: 'white',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    ...SHADOWS.sm,
  },
  
  // Button styles
  button: {
    primary: {
      backgroundColor: '#007AFF',
      borderRadius: BORDER_RADIUS.md,
      paddingVertical: SPACING.sm,
      paddingHorizontal: SPACING.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    secondary: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#007AFF',
      borderRadius: BORDER_RADIUS.md,
      paddingVertical: SPACING.sm,
      paddingHorizontal: SPACING.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#E5E5EA',
      borderRadius: BORDER_RADIUS.md,
      paddingVertical: SPACING.sm,
      paddingHorizontal: SPACING.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
  },
  
  // Input styles
  input: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    fontSize: TYPOGRAPHY.body.fontSize,
    backgroundColor: 'white',
  },
  
  // Container styles
  container: {
    flex: 1,
    padding: SPACING.md,
  },
  
  // Row styles
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },
  
  // Center styles
  center: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  
  // Space between styles
  spaceBetween: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
};

// Responsive design utilities
export const RESPONSIVE = {
  // Screen breakpoints (for web)
  breakpoints: {
    mobile: 768,
    tablet: 1024,
    desktop: 1200,
  },
  
  // Responsive spacing
  getSpacing: (baseSize: keyof Spacing, multiplier: number = 1) => 
    SPACING[baseSize] * multiplier,
  
  // Responsive typography
  getTypography: (variant: keyof Typography, scale: number = 1) => {
    const base = TYPOGRAPHY[variant];
    return {
      ...base,
      fontSize: base.fontSize * scale,
      lineHeight: base.lineHeight * scale,
    };
  },
};

// Animation constants
export const ANIMATIONS = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  easing: {
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
  },
};

// Z-index constants
export const Z_INDEX = {
  base: 0,
  card: 1,
  modal: 1000,
  overlay: 999,
  tooltip: 1001,
  toast: 1002,
};

// Export everything
export default {
  SPACING,
  TYPOGRAPHY,
  BORDER_RADIUS,
  SHADOWS,
  DESIGN_TOKENS,
  COMMON_STYLES,
  RESPONSIVE,
  ANIMATIONS,
  Z_INDEX,
  createSpacing,
  createTypography,
  createBorderRadius,
  createShadow,
}; 