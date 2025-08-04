import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface WishlistItem {
  id: string;
  type: 'city' | 'place';
  itemId: string;
  name: string;
  addedAt: string;
  category?: string;
  image?: string;
}

interface WishlistState {
  items: WishlistItem[];
  isLoading: boolean;
  error: string | null;
}

const initialState: WishlistState = {
  items: [],
  isLoading: false,
  error: null,
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    addToWishlist: (state, action: PayloadAction<WishlistItem>) => {
      const existingItem = state.items.find(
        item => item.itemId === action.payload.itemId && item.type === action.payload.type
      );
      if (!existingItem) {
        state.items.push(action.payload);
      }
    },
    removeFromWishlist: (state, action: PayloadAction<{ itemId: string; type: 'city' | 'place' }>) => {
      state.items = state.items.filter(
        item => !(item.itemId === action.payload.itemId && item.type === action.payload.type)
      );
    },
    clearWishlist: (state) => {
      state.items = [];
    },
    setWishlistItems: (state, action: PayloadAction<WishlistItem[]>) => {
      state.items = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  setWishlistItems,
  setLoading,
  setError,
} = wishlistSlice.actions;

export default wishlistSlice.reducer; 