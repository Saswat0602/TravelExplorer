// Comprehensive accessibility utilities

import { AccessibilityProps } from 'react-native';

export interface AccessibilityConfig {
  accessible?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: AccessibilityProps['accessibilityRole'];
  accessibilityState?: AccessibilityProps['accessibilityState'];
  accessibilityValue?: AccessibilityProps['accessibilityValue'];
  accessibilityActions?: AccessibilityProps['accessibilityActions'];
  onAccessibilityAction?: AccessibilityProps['onAccessibilityAction'];
}

// Common accessibility roles
export const ACCESSIBILITY_ROLES = {
  BUTTON: 'button',
  LINK: 'link',
  HEADER: 'header',
  IMAGE: 'image',
  TEXT: 'text',
  SEARCH: 'search',
  TAB: 'tab',
  TABLIST: 'tablist',
  LIST: 'list',
  LISTITEM: 'listitem',
  CHECKBOX: 'checkbox',
  RADIO: 'radio',
  SWITCH: 'switch',
  SLIDER: 'slider',
  PROGRESSBAR: 'progressbar',
  SPINBUTTON: 'spinbutton',
  COMBOBOX: 'combobox',
  MENU: 'menu',
  MENUITEM: 'menuitem',
  TOOLBAR: 'toolbar',
  TOOLTIP: 'tooltip',
  ALERT: 'alert',
  DIALOG: 'dialog',
  BANNER: 'banner',
  MAIN: 'main',
  NAVIGATION: 'navigation',
  CONTENTINFO: 'contentinfo',
  COMPLEMENTARY: 'complementary',
  ARTICLE: 'article',
  SECTION: 'section',
  FORM: 'form',
  SEARCHBOX: 'searchbox',
} as const;

// Common accessibility states
export const ACCESSIBILITY_STATES = {
  SELECTED: 'selected',
  DISABLED: 'disabled',
  CHECKED: 'checked',
  UNCHECKED: 'unchecked',
  EXPANDED: 'expanded',
  COLLAPSED: 'collapsed',
  BUSY: 'busy',
  PRESSED: 'pressed',
} as const;

// Common accessibility actions
export const ACCESSIBILITY_ACTIONS = {
  ACTIVATE: 'activate',
  LONGPRESS: 'longpress',
  INCREMENT: 'increment',
  DECREMENT: 'decrement',
  MAGIC_TAP: 'magictap',
  ESCAPE: 'escape',
} as const;

// Accessibility helper functions
export class AccessibilityHelper {
  // Create accessibility props for buttons
  static createButtonAccessibility(
    label: string,
    hint?: string,
    isDisabled: boolean = false
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.BUTTON,
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityState: {
        disabled: isDisabled,
      },
      accessibilityActions: [
        { name: ACCESSIBILITY_ACTIONS.ACTIVATE, label: 'Activate' },
        { name: ACCESSIBILITY_ACTIONS.LONGPRESS, label: 'Long press' },
      ],
    };
  }

  // Create accessibility props for images
  static createImageAccessibility(
    label: string,
    hint?: string,
    isDecorative: boolean = false
  ): AccessibilityConfig {
    return {
      accessible: !isDecorative,
      accessibilityRole: ACCESSIBILITY_ROLES.IMAGE,
      accessibilityLabel: isDecorative ? undefined : label,
      accessibilityHint: hint,
    };
  }

  // Create accessibility props for text
  static createTextAccessibility(
    label: string,
    hint?: string,
    isHeading: boolean = false
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: isHeading ? ACCESSIBILITY_ROLES.HEADER : ACCESSIBILITY_ROLES.TEXT,
      accessibilityLabel: label,
      accessibilityHint: hint,
    };
  }

  // Create accessibility props for form inputs
  static createInputAccessibility(
    label: string,
    hint?: string,
    placeholder?: string,
    value?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.TEXT,
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityValue: {
        text: value || placeholder || '',
      },
    };
  }

  // Create accessibility props for lists
  static createListAccessibility(
    label: string,
    itemCount: number,
    hint?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.LIST,
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityValue: {
        max: itemCount,
      },
    };
  }

  // Create accessibility props for list items
  static createListItemAccessibility(
    label: string,
    index: number,
    total: number,
    hint?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.LISTITEM,
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityValue: {
        min: index + 1,
        max: total,
        now: index + 1,
      },
    };
  }

  // Create accessibility props for navigation
  static createNavigationAccessibility(
    label: string,
    hint?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.NAVIGATION,
      accessibilityLabel: label,
      accessibilityHint: hint,
    };
  }

  // Create accessibility props for search
  static createSearchAccessibility(
    label: string,
    hint?: string,
    placeholder?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.SEARCHBOX,
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityValue: {
        text: placeholder || '',
      },
    };
  }

  // Create accessibility props for tabs
  static createTabAccessibility(
    label: string,
    isSelected: boolean,
    hint?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.TAB,
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityState: {
        selected: isSelected,
      },
    };
  }

  // Create accessibility props for switches
  static createSwitchAccessibility(
    label: string,
    isEnabled: boolean,
    hint?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.SWITCH,
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityState: {
        checked: isEnabled,
      },
    };
  }

  // Create accessibility props for checkboxes
  static createCheckboxAccessibility(
    label: string,
    isChecked: boolean,
    hint?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.CHECKBOX,
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityState: {
        checked: isChecked,
      },
    };
  }

  // Create accessibility props for sliders
  static createSliderAccessibility(
    label: string,
    value: number,
    min: number,
    max: number,
    hint?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.SLIDER,
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityValue: {
        min,
        max,
        now: value,
      },
    };
  }

  // Create accessibility props for progress bars
  static createProgressAccessibility(
    label: string,
    value: number,
    max: number,
    hint?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.PROGRESSBAR,
      accessibilityLabel: label,
      accessibilityHint: hint,
      accessibilityValue: {
        max,
        now: value,
      },
    };
  }

  // Create accessibility props for alerts
  static createAlertAccessibility(
    label: string,
    hint?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.ALERT,
      accessibilityLabel: label,
      accessibilityHint: hint,
    };
  }

  // Create accessibility props for dialogs
  static createDialogAccessibility(
    label: string,
    hint?: string
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES.DIALOG,
      accessibilityLabel: label,
      accessibilityHint: hint,
    };
  }

  // Generate descriptive labels for common UI elements
  static generateLabel(element: string, action?: string, context?: string): string {
    let label = element;
    
    if (action) {
      label = `${action} ${label}`;
    }
    
    if (context) {
      label = `${label} in ${context}`;
    }
    
    return label;
  }

  // Generate helpful hints for common actions
  static generateHint(action: string, element: string): string {
    return `Double tap to ${action} ${element}`;
  }

  // Create comprehensive accessibility config
  static createAccessibilityConfig(
    role: keyof typeof ACCESSIBILITY_ROLES,
    label: string,
    options: {
      hint?: string;
      state?: Partial<AccessibilityProps['accessibilityState']>;
      value?: AccessibilityProps['accessibilityValue'];
      actions?: Array<{ name: string; label: string }>;
    } = {}
  ): AccessibilityConfig {
    return {
      accessible: true,
      accessibilityRole: ACCESSIBILITY_ROLES[role],
      accessibilityLabel: label,
      accessibilityHint: options.hint,
      accessibilityState: options.state,
      accessibilityValue: options.value,
      accessibilityActions: options.actions,
    };
  }
}

// Convenience functions
export const createButtonAccessibility = (
  label: string,
  hint?: string,
  isDisabled?: boolean
) => AccessibilityHelper.createButtonAccessibility(label, hint, isDisabled);

export const createImageAccessibility = (
  label: string,
  hint?: string,
  isDecorative?: boolean
) => AccessibilityHelper.createImageAccessibility(label, hint, isDecorative);

export const createTextAccessibility = (
  label: string,
  hint?: string,
  isHeading?: boolean
) => AccessibilityHelper.createTextAccessibility(label, hint, isHeading);

export const createInputAccessibility = (
  label: string,
  hint?: string,
  placeholder?: string,
  value?: string
) => AccessibilityHelper.createInputAccessibility(label, hint, placeholder, value);

export const createListAccessibility = (
  label: string,
  itemCount: number,
  hint?: string
) => AccessibilityHelper.createListAccessibility(label, itemCount, hint);

export const createListItemAccessibility = (
  label: string,
  index: number,
  total: number,
  hint?: string
) => AccessibilityHelper.createListItemAccessibility(label, index, total, hint);

export const createNavigationAccessibility = (
  label: string,
  hint?: string
) => AccessibilityHelper.createNavigationAccessibility(label, hint);

export const createSearchAccessibility = (
  label: string,
  hint?: string,
  placeholder?: string
) => AccessibilityHelper.createSearchAccessibility(label, hint, placeholder);

export const createTabAccessibility = (
  label: string,
  isSelected: boolean,
  hint?: string
) => AccessibilityHelper.createTabAccessibility(label, isSelected, hint);

export const createSwitchAccessibility = (
  label: string,
  isEnabled: boolean,
  hint?: string
) => AccessibilityHelper.createSwitchAccessibility(label, isEnabled, hint);

export const createCheckboxAccessibility = (
  label: string,
  isChecked: boolean,
  hint?: string
) => AccessibilityHelper.createCheckboxAccessibility(label, isChecked, hint);

export const createSliderAccessibility = (
  label: string,
  value: number,
  min: number,
  max: number,
  hint?: string
) => AccessibilityHelper.createSliderAccessibility(label, value, min, max, hint);

export const createProgressAccessibility = (
  label: string,
  value: number,
  max: number,
  hint?: string
) => AccessibilityHelper.createProgressAccessibility(label, value, max, hint);

export const createAlertAccessibility = (
  label: string,
  hint?: string
) => AccessibilityHelper.createAlertAccessibility(label, hint);

export const createDialogAccessibility = (
  label: string,
  hint?: string
) => AccessibilityHelper.createDialogAccessibility(label, hint);

export const generateLabel = (
  element: string,
  action?: string,
  context?: string
) => AccessibilityHelper.generateLabel(element, action, context);

export const generateHint = (
  action: string,
  element: string
) => AccessibilityHelper.generateHint(action, element); 