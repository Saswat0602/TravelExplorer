import { getDB } from '../db';

export const createWishlistTable = async () => {
    const db = getDB();
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS wishlist (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                item_type TEXT NOT NULL,
                item_id TEXT NOT NULL,
                name TEXT NOT NULL,
                added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            );
        `);
        console.log("✅ Table 'wishlist' created successfully");
    } catch (error) {
        console.error("❌ Error creating wishlist table: ", error);
    }
};

export const addToWishlist = async (userId: number, itemType: string, itemId: string, name: string) => {
    const db = getDB();
    try {
        await db.runAsync(
            'INSERT OR IGNORE INTO wishlist (user_id, item_type, item_id, name) VALUES (?, ?, ?, ?)',
            userId, itemType, itemId, name
        );
        console.log('✅ Item added to wishlist successfully:', name);
    } catch (error) {
        console.error("❌ Error adding to wishlist: ", error);
        throw error;
    }
};

export const getWishlistByUser = async (userId: number) => {
    const db = getDB();
    try {
        const items = await db.getAllAsync(
            'SELECT * FROM wishlist WHERE user_id = ? ORDER BY added_at DESC',
            userId
        );
        console.log('✅ Wishlist items fetched:', items.length);
        return items;
    } catch (error) {
        console.error("❌ Error getting wishlist: ", error);
        return [];
    }
};

export const getWishlistByType = async (userId: number, itemType: string) => {
    const db = getDB();
    try {
        const items = await db.getAllAsync(
            'SELECT * FROM wishlist WHERE user_id = ? AND item_type = ? ORDER BY added_at DESC',
            userId, itemType
        );
        return items;
    } catch (error) {
        console.error("❌ Error getting wishlist by type: ", error);
        return [];
    }
};

export const checkWishlistItem = async (userId: number, itemType: string, itemId: string) => {
    const db = getDB();
    try {
        const item = await db.getFirstAsync(
            'SELECT * FROM wishlist WHERE user_id = ? AND item_type = ? AND item_id = ?',
            userId, itemType, itemId
        );
        return item !== null;
    } catch (error) {
        console.error("❌ Error checking wishlist item: ", error);
        return false;
    }
};

export const removeFromWishlist = async (userId: number, itemType: string, itemId: string) => {
    const db = getDB();
    try {
        const result = await db.runAsync(
            'DELETE FROM wishlist WHERE user_id = ? AND item_type = ? AND item_id = ?',
            userId, itemType, itemId
        );
        console.log(`✅ Item removed from wishlist. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error removing from wishlist: ", error);
        throw error;
    }
};

export const clearUserWishlist = async (userId: number) => {
    const db = getDB();
    try {
        const result = await db.runAsync('DELETE FROM wishlist WHERE user_id = ?', userId);
        console.log(`✅ User wishlist cleared. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error clearing user wishlist: ", error);
        throw error;
    }
};

export const getAllWishlistItems = async () => {
    const db = getDB();
    try {
        const items = await db.getAllAsync('SELECT * FROM wishlist ORDER BY added_at DESC');
        console.log('✅ All wishlist items fetched:', items.length);
        return items;
    } catch (error) {
        console.error("❌ Error fetching all wishlist items: ", error);
        return [];
    }
};

export const deleteWishlistItemById = async (wishlistId: number) => {
    const db = getDB();
    try {
        const result = await db.runAsync('DELETE FROM wishlist WHERE id = ?', wishlistId);
        console.log(`✅ Wishlist item with ID ${wishlistId} deleted. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error deleting wishlist item: ", error);
        throw error;
    }
};

export const deleteAllWishlistItems = async () => {
    const db = getDB();
    try {
        await db.runAsync('DELETE FROM wishlist');
        console.log('✅ All wishlist items deleted');
    } catch (error) {
        console.error("❌ Error deleting all wishlist items:", error);
        throw error;
    }
}; 