import { databaseManager } from '../db';

export const createSearchHistoryTable = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS search_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                query TEXT NOT NULL,
                result_city_id TEXT,
                searched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            );
        `);
        console.log("✅ Table 'search_history' created successfully");
    } catch (error) {
        console.error("❌ Error creating search_history table: ", error);
    }
};

export const saveSearchHistory = async (userId: number, query: string, resultCityId?: string) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            'INSERT INTO search_history (user_id, query, result_city_id) VALUES (?, ?, ?)',
            userId, query, resultCityId || null
        );
        console.log('✅ Search history saved successfully');
    } catch (error) {
        console.error("❌ Error saving search history: ", error);
        throw error;
    }
};

export const getSearchHistoryByUser = async (userId: number, limit: number = 20) => {
    const db = await databaseManager.getConnection();
    try {
        const history = await db.getAllAsync(
            'SELECT * FROM search_history WHERE user_id = ? ORDER BY searched_at DESC LIMIT ?',
            userId, limit
        );
        console.log('✅ Search history fetched:', history.length);
        return history;
    } catch (error) {
        console.error("❌ Error getting search history: ", error);
        return [];
    }
};

export const getSearchHistoryByQuery = async (userId: number, query: string) => {
    const db = await databaseManager.getConnection();
    try {
        const history = await db.getAllAsync(
            'SELECT * FROM search_history WHERE user_id = ? AND query LIKE ? ORDER BY searched_at DESC',
            userId, `%${query}%`
        );
        return history;
    } catch (error) {
        console.error("❌ Error getting search history by query: ", error);
        return [];
    }
};

export const getPopularSearches = async (userId: number, limit: number = 10) => {
    const db = await databaseManager.getConnection();
    try {
        const searches = await db.getAllAsync(
            `SELECT query, COUNT(*) as count 
             FROM search_history 
             WHERE user_id = ? 
             GROUP BY query 
             ORDER BY count DESC 
             LIMIT ?`,
            userId, limit
        );
        return searches;
    } catch (error) {
        console.error("❌ Error getting popular searches: ", error);
        return [];
    }
};

export const getRecentSearches = async (userId: number, limit: number = 10) => {
    const db = await databaseManager.getConnection();
    try {
        const searches = await db.getAllAsync(
            'SELECT DISTINCT query FROM search_history WHERE user_id = ? ORDER BY searched_at DESC LIMIT ?',
            userId, limit
        );
        return searches.map((item: any) => item.query);
    } catch (error) {
        console.error("❌ Error getting recent searches: ", error);
        return [];
    }
};

export const clearUserSearchHistory = async (userId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync('DELETE FROM search_history WHERE user_id = ?', userId);
        console.log(`✅ User search history cleared. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error clearing user search history: ", error);
        throw error;
    }
};

export const deleteSearchHistoryById = async (historyId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync('DELETE FROM search_history WHERE id = ?', historyId);
        console.log(`✅ Search history with ID ${historyId} deleted. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error deleting search history: ", error);
        throw error;
    }
};

export const getAllSearchHistory = async () => {
    const db = await databaseManager.getConnection();
    try {
        const history = await db.getAllAsync('SELECT * FROM search_history ORDER BY searched_at DESC');
        console.log('✅ All search history fetched:', history.length);
        return history;
    } catch (error) {
        console.error("❌ Error fetching all search history: ", error);
        return [];
    }
};

export const deleteAllSearchHistory = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync('DELETE FROM search_history');
        console.log('✅ All search history deleted');
    } catch (error) {
        console.error("❌ Error deleting all search history:", error);
        throw error;
    }
}; 