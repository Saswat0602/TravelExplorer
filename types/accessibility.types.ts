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

export type AccessibilityRole = 
  | 'none'
  | 'button'
  | 'link'
  | 'header'
  | 'search'
  | 'image'
  | 'keyboardkey'
  | 'text'
  | 'adjustable'
  | 'imagebutton'
  | 'summary'
  | 'alert'
  | 'checkbox'
  | 'combobox'
  | 'menu'
  | 'menubar'
  | 'menuitem'
  | 'progressbar'
  | 'radio'
  | 'radiogroup'
  | 'scrollbar'
  | 'spinbutton'
  | 'switch'
  | 'tab'
  | 'tablist'
  | 'timer'
  | 'toolbar'
  | 'tooltip'
  | 'grid'
  | 'pager'
  | 'scrollview'
  | 'horizontalscrollview'
  | 'viewgroup'
  | 'webview'
  | 'drawerlayout'
  | 'slidingdrawer'
  | 'iconmenu';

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
  SLIDER: 'adjustable', // Use 'adjustable' instead of 'slider'
  DIALOG: 'alert', // Use 'alert' instead of 'dialog'
  NAVIGATION: 'header', // Use 'header' instead of 'navigation'
  LISTITEM: 'text', // Use 'text' instead of 'listitem'
  SEARCHBOX: 'search', // Use 'search' instead of 'searchbox'
};
