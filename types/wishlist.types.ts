// Wishlist-related types for the Travel Explorer app

// Wishlist item interface
export interface WishlistItem {
  id: number;
  userId: number;
  itemType: 'city' | 'place';
  itemId: string;
  name: string;
  addedAt: string;
  category?: string;
  notes?: string;
}

// Wishlist state for Redux
export interface WishlistState {
  items: WishlistItem[];
  isLoading: boolean;
  error: string | null;
} 