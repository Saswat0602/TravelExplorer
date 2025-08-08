// Accessibility-related types for the Travel Explorer app

import { AccessibilityProps } from 'react-native';

export interface AccessibilityConfig {
  accessibilityRole?: AccessibilityProps['accessibilityRole'];
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityState?: AccessibilityProps['accessibilityState'];
  accessibilityValue?: AccessibilityProps['accessibilityValue'];
  accessibilityActions?: AccessibilityProps['accessibilityActions'];
  accessibilityViewIsModal?: boolean;
  accessibilityElementsHidden?: boolean;
  accessibilityIgnoresInvertColors?: boolean;
  accessibilityLiveRegion?: AccessibilityProps['accessibilityLiveRegion'];
  accessibilityPosition?: AccessibilityProps['accessibilityPosition'];
  accessibilityTraits?: AccessibilityProps['accessibilityTraits'];
}

// Use the actual React Native accessibility roles
export type AccessibilityRole = AccessibilityProps['accessibilityRole'];

export const ACCESSIBILITY_ROLES: Record<string, AccessibilityRole> = {
  BUTTON: 'button',
  LINK: 'link',
  HEADER: 'header',
  SEARCH: 'search',
  IMAGE: 'image',
  TEXT: 'text',
  ALERT: 'alert',
  CHECKBOX: 'checkbox',
  COMBOBOX: 'combobox',
  MENU: 'menu',
  MENUITEM: 'menuitem',
  PROGRESSBAR: 'progressbar',
  RADIO: 'radio',
  SWITCH: 'switch',
  TAB: 'tab',
  TIMER: 'timer',
  TOOLBAR: 'toolbar',
  GRID: 'grid',
  SCROLLVIEW: 'scrollview',
  VIEWGROUP: 'viewgroup',
  WEBVIEW: 'webview',
  ADJUSTABLE: 'adjustable', // Use 'adjustable' instead of 'slider'
  LIST: 'list',
  LISTITEM: 'listitem',
  TABLIST: 'tablist',
  SPINBUTTON: 'spinbutton',
  RADIOGROUP: 'radiogroup',
  SCROLLBAR: 'scrollbar',
  SUMMARY: 'summary',
  IMAGEBUTTON: 'imagebutton',
  KEYBOARDKEY: 'keyboardkey',
  NONE: 'none',
};
