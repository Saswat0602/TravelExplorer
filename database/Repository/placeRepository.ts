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
                description TEXT,
                image_url TEXT,
                website TEXT,
                phone TEXT,
                opening_hours TEXT,
                price_level TEXT,
                types TEXT,
                distance REAL,
                is_favorite INTEGER DEFAULT 0,
                visit_count INTEGER DEFAULT 0,
                last_visited DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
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
            `INSERT OR REPLACE INTO places (
                place_id, name, category, address, latitude, longitude, rating, city_id,
                description, image_url, website, phone, opening_hours, price_level, types, distance
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            place.id, place.name, place.category, place.address, place.latitude, place.longitude, 
            place.rating, place.cityId, place.description, place.image_url, place.website, 
            place.phone, place.opening_hours, place.price_level, place.types, place.distance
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

// Enhanced functions for maps and place management
export const getPlacesNearby = async (latitude: number, longitude: number, radiusKm: number = 10) => {
    const db = await databaseManager.getConnection();
    try {
        // Using Haversine formula for distance calculation
        const places = await db.getAllAsync(`
            SELECT *, 
            (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
            cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
            sin(radians(latitude)))) AS distance
            FROM places 
            WHERE distance <= ?
            ORDER BY distance ASC
        `, latitude, longitude, latitude, radiusKm);
        return places;
    } catch (error) {
        console.error("❌ Error fetching nearby places: ", error);
        return [];
    }
};

export const toggleFavoritePlace = async (placeId: string) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync(`
            UPDATE places 
            SET is_favorite = CASE WHEN is_favorite = 1 THEN 0 ELSE 1 END,
                updated_at = CURRENT_TIMESTAMP
            WHERE place_id = ?
        `, placeId);
        console.log(`✅ Place favorite status toggled. Rows affected: ${result.changes}`);
        return result.changes > 0;
    } catch (error) {
        console.error("❌ Error toggling favorite place: ", error);
        throw error;
    }
};

export const getFavoritePlaces = async () => {
    const db = await databaseManager.getConnection();
    try {
        const places = await db.getAllAsync(
            'SELECT * FROM places WHERE is_favorite = 1 ORDER BY updated_at DESC'
        );
        return places;
    } catch (error) {
        console.error("❌ Error fetching favorite places: ", error);
        return [];
    }
};

export const incrementVisitCount = async (placeId: string) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(`
            UPDATE places 
            SET visit_count = visit_count + 1,
                last_visited = CURRENT_TIMESTAMP,
                updated_at = CURRENT_TIMESTAMP
            WHERE place_id = ?
        `, placeId);
        console.log('✅ Visit count incremented for place:', placeId);
    } catch (error) {
        console.error("❌ Error incrementing visit count: ", error);
        throw error;
    }
};

export const getPlacesByType = async (type: string) => {
    const db = await databaseManager.getConnection();
    try {
        const places = await db.getAllAsync(
            'SELECT * FROM places WHERE types LIKE ? ORDER BY rating DESC',
            `%${type}%`
        );
        return places;
    } catch (error) {
        console.error("❌ Error fetching places by type: ", error);
        return [];
    }
};

export const getMostVisitedPlaces = async (limit: number = 10) => {
    const db = await databaseManager.getConnection();
    try {
        const places = await db.getAllAsync(
            'SELECT * FROM places WHERE visit_count > 0 ORDER BY visit_count DESC LIMIT ?',
            limit
        );
        return places;
    } catch (error) {
        console.error("❌ Error fetching most visited places: ", error);
        return [];
    }
}; 