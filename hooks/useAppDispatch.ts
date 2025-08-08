import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../types/redux.types';

// Use throughout your app instead of plain `useDispatch`
export const useAppDispatch = (): AppDispatch => useDispatch<AppDispatch>(); 