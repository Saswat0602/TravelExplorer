// Redux-related types for the Travel Explorer app

import { Action, ThunkDispatch } from '@reduxjs/toolkit';
import { RootState } from '../store';

export type AppDispatch = ThunkDispatch<RootState, unknown, Action<string>>;

export interface AsyncThunkConfig {
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: string;
}

// Extend the Action type to include async thunk actions
export type AppAction = Action<string> | any; // Allow async thunk actions 