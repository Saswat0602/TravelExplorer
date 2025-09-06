// Redux-related types for the Travel Explorer app

import { Action } from '@reduxjs/toolkit';
import type { AppDispatch, RootState } from '../store';

// Re-export types for convenience
export type { AppDispatch, RootState };

export interface AsyncThunkConfig {
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: string;
}

// Extend the Action type to include async thunk actions
export type AppAction = Action<string> | any; // Allow async thunk actions

// Type selector for useSelector hook
export type AppSelector<TSelected = unknown> = (state: RootState) => TSelected;