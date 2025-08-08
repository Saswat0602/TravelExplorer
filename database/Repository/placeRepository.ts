import { databaseManager } from '../db';

export const createPlaceTable = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS places (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                place_id TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                category TEXT,
                address TEXT,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                rating REAL,
                city_id TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (city_id) REFERENCES cities (city_id)
            );
        `);
        console.log("✅ Table 'places' created successfully");
    } catch (error) {
        console.error("❌ Error creating places table: ", error);
    }
};

export const insertPlace = async (place: any) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            `INSERT OR REPLACE INTO places (place_id, name, category, address, latitude, longitude, rating, city_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            place.id, place.name, place.category, place.address, place.latitude, place.longitude, place.rating, place.cityId
        );
        console.log('✅ Place inserted/updated successfully:', place.name);
    } catch (error) {
        console.error("❌ Error inserting place: ", error);
        throw error;
    }
};

export const getAllPlaces = async () => {
    const db = await databaseManager.getConnection();
    try {
        const places = await db.getAllAsync('SELECT * FROM places ORDER BY created_at DESC');
        console.log('✅ All places fetched:', places.length);
        return places;
    } catch (error) {
        console.error("❌ Error fetching places: ", error);
        return [];
    }
};

export const getPlaceById = async (placeId: string) => {
    const db = await databaseManager.getConnection();
    try {
        const place = await db.getFirstAsync('SELECT * FROM places WHERE place_id = ?', placeId);
        return place;
    } catch (error) {
        console.error("❌ Error fetching place by ID: ", error);
        return null;
    }
};

export const getPlaceByName = async (name: string) => {
    const db = await databaseManager.getConnection();
    try {
        const place = await db.getFirstAsync('SELECT * FROM places WHERE name = ?', name);
        return place;
    } catch (error) {
        console.error("❌ Error fetching place by name: ", error);
        return null;
    }
};

export const getPlacesByCity = async (cityId: string) => {
    const db = await databaseManager.getConnection();
    try {
        const places = await db.getAllAsync(
            'SELECT * FROM places WHERE city_id = ? ORDER BY name ASC',
            cityId
        );
        return places;
    } catch (error) {
        console.error("❌ Error fetching places by city: ", error);
        return [];
    }
};

export const getPlacesByCategory = async (category: string) => {
    const db = await databaseManager.getConnection();
    try {
        const places = await db.getAllAsync(
            'SELECT * FROM places WHERE category = ? ORDER BY name ASC',
            category
        );
        return places;
    } catch (error) {
        console.error("❌ Error fetching places by category: ", error);
        return [];
    }
};

export const searchPlaces = async (query: string) => {
    const db = await databaseManager.getConnection();
    try {
        const places = await db.getAllAsync(
            'SELECT * FROM places WHERE name LIKE ? OR address LIKE ? ORDER BY name ASC',
            `%${query}%`, `%${query}%`
        );
        console.log('✅ Places search results:', places.length);
        return places;
    } catch (error) {
        console.error("❌ Error searching places: ", error);
        return [];
    }
};

export const getPlacesByRating = async (minRating: number) => {
    const db = await databaseManager.getConnection();
    try {
        const places = await db.getAllAsync(
            'SELECT * FROM places WHERE rating >= ? ORDER BY rating DESC',
            minRating
        );
        return places;
    } catch (error) {
        console.error("❌ Error fetching places by rating: ", error);
        return [];
    }
};

export const updatePlace = async (placeId: string, placeData: any) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            `UPDATE places SET name = ?, category = ?, address = ?, latitude = ?, longitude = ?, rating = ?, city_id = ?
             WHERE place_id = ?`,
            placeData.name, placeData.category, placeData.address, placeData.latitude, placeData.longitude, placeData.rating, placeData.cityId, placeId
        );
        console.log("✅ Place updated successfully");
    } catch (error) {
        console.error("❌ Error updating place: ", error);
        throw error;
    }
};

export const deletePlaceById = async (placeId: string) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync('DELETE FROM places WHERE place_id = ?', placeId);
        console.log(`✅ Place with ID ${placeId} deleted. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error deleting place: ", error);
        throw error;
    }
};

export const deleteAllPlaces = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync('DELETE FROM places');
        console.log('✅ All places deleted');
    } catch (error) {
        console.error("❌ Error deleting all places:", error);
        throw error;
    }
}; 