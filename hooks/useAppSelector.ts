import { TypedUseSelectorHook, useSelector } from 'react-redux';
import type { AppSelector, RootState } from '../types/redux.types';

// Use throughout your app instead of plain `useSelector`
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Typed selector helper
export const createSelector = <T>(selector: AppSelector<T>) => selector; 