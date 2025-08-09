import { CityData } from '../../types';
import { databaseManager } from '../db';

export const createWishlistTable = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS wishlist (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                item_type TEXT NOT NULL,
                item_id TEXT NOT NULL,
                name TEXT NOT NULL,
                data TEXT, -- JSON string containing complete item data
                added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            );
        `);
        console.log("✅ Table 'wishlist' created successfully");
    } catch (error) {
        console.error("❌ Error creating wishlist table: ", error);
    }
};

export const addToWishlist = async (userId: number, itemType: string, itemId: string, name: string, itemData?: any) => {
    const db = await databaseManager.getConnection();
    try {
        const jsonData = itemData ? JSON.stringify(itemData) : null;
        await db.runAsync(
            'INSERT OR IGNORE INTO wishlist (user_id, item_type, item_id, name, data) VALUES (?, ?, ?, ?, ?)',
            userId, itemType, itemId, name, jsonData
        );
        console.log('✅ Item added to wishlist successfully:', name);
    } catch (error) {
        console.error("❌ Error adding to wishlist: ", error);
        throw error;
    }
};

export const addCityToWishlist = async (userId: number, cityData: CityData) => {
    const db = await databaseManager.getConnection();
    try {
        const jsonData = JSON.stringify(cityData);
        await db.runAsync(
            'INSERT OR IGNORE INTO wishlist (user_id, item_type, item_id, name, data) VALUES (?, ?, ?, ?, ?)',
            userId, 'city', cityData.id, cityData.name, jsonData
        );
        console.log('✅ City added to wishlist successfully:', cityData.name);
    } catch (error) {
        console.error("❌ Error adding city to wishlist: ", error);
        throw error;
    }
};

export const getWishlistByUser = async (userId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const items = await db.getAllAsync(
            'SELECT * FROM wishlist WHERE user_id = ? ORDER BY added_at DESC',
            userId
        );
        
        // Parse JSON data for each item
        const parsedItems = items.map((item: any) => ({
            ...item,
            data: (item as any).data ? JSON.parse((item as any).data) : null
        }));
        
        console.log('✅ Wishlist items fetched:', parsedItems.length);
        return parsedItems;
    } catch (error) {
        console.error("❌ Error getting wishlist: ", error);
        return [];
    }
};

export const getWishlistCitiesByUser = async (userId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const items = await db.getAllAsync(
            'SELECT * FROM wishlist WHERE user_id = ? AND item_type = ? ORDER BY added_at DESC',
            userId, 'city'
        );
        
        // Parse JSON data for city items
        const parsedCities = items.map((item: any) => ({
            ...item,
            data: item.data ? JSON.parse(item.data) : null
        }));
        
        console.log('✅ Wishlist cities fetched:', parsedCities.length);
        return parsedCities;
    } catch (error) {
        console.error("❌ Error getting wishlist cities: ", error);
        return [];
    }
};

export const getWishlistByType = async (userId: number, itemType: string) => {
    const db = await databaseManager.getConnection();
    try {
        const items = await db.getAllAsync(
            'SELECT * FROM wishlist WHERE user_id = ? AND item_type = ? ORDER BY added_at DESC',
            userId, itemType
        );
        
        // Parse JSON data for each item
        const parsedItems = items.map((item: any) => ({
            ...item,
            data: (item as any).data ? JSON.parse((item as any).data) : null
        }));
        
        return parsedItems;
    } catch (error) {
        console.error("❌ Error getting wishlist by type: ", error);
        return [];
    }
};

export const getWishlistItemById = async (userId: number, itemType: string, itemId: string) => {
    const db = await databaseManager.getConnection();
    try {
        const item = await db.getFirstAsync(
            'SELECT * FROM wishlist WHERE user_id = ? AND item_type = ? AND item_id = ?',
            userId, itemType, itemId
        ) as any;
        
        if (item) {
            return {
                ...item,
                data: item.data ? JSON.parse(item.data) : null
            };
        }
        return null;
    } catch (error) {
        console.error("❌ Error getting wishlist item: ", error);
        return null;
    }
};

export const checkWishlistItem = async (userId: number, itemType: string, itemId: string) => {
    const db = await databaseManager.getConnection();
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
    const db = await databaseManager.getConnection();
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
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync('DELETE FROM wishlist WHERE user_id = ?', userId);
        console.log(`✅ User wishlist cleared. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error clearing user wishlist: ", error);
        throw error;
    }
};

export const getAllWishlistItems = async () => {
    const db = await databaseManager.getConnection();
    try {
        const items = await db.getAllAsync('SELECT * FROM wishlist ORDER BY added_at DESC');
        
        // Parse JSON data for each item
        const parsedItems = items.map((item: any) => ({
            ...item,
            data: item.data ? JSON.parse(item.data) : null
        }));
        
        console.log('✅ All wishlist items fetched:', parsedItems.length);
        return parsedItems;
    } catch (error) {
        console.error("❌ Error fetching all wishlist items: ", error);
        return [];
    }
};

export const deleteWishlistItemById = async (wishlistId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync('DELETE FROM wishlist WHERE id = ?', wishlistId);
        console.log(`✅ Wishlist item with ID ${wishlistId} deleted. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error deleting wishlist item: ", error);
        throw error;
    }
};

export const deleteAllWishlistItems = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync('DELETE FROM wishlist');
        console.log('✅ All wishlist items deleted');
    } catch (error) {
        console.error("❌ Error deleting all wishlist items:", error);
        throw error;
    }
}; 