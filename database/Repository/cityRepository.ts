import { getDB } from '../db';

export const createCityTable = async () => {
    const db = getDB();
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS cities (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                city_id TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                country TEXT NOT NULL,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                population INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log("✅ Table 'cities' created successfully");
    } catch (error) {
        console.error("❌ Error creating cities table: ", error);
    }
};

export const insertCity = async (city: any) => {
    const db = getDB();
    try {
        await db.runAsync(
            `INSERT OR REPLACE INTO cities (city_id, name, country, latitude, longitude, population)
             VALUES (?, ?, ?, ?, ?, ?)`,
            city.id, city.name, city.country, city.latitude, city.longitude, city.population
        );
        console.log('✅ City inserted/updated successfully:', city.name);
    } catch (error) {
        console.error("❌ Error inserting city: ", error);
        throw error;
    }
};

export const getAllCities = async () => {
    const db = getDB();
    try {
        const cities = await db.getAllAsync('SELECT * FROM cities ORDER BY created_at DESC');
        console.log('✅ All cities fetched:', cities.length);
        return cities;
    } catch (error) {
        console.error("❌ Error fetching cities: ", error);
        return [];
    }
};

export const getCityById = async (cityId: string) => {
    const db = getDB();
    try {
        const city = await db.getFirstAsync('SELECT * FROM cities WHERE city_id = ?', cityId);
        return city;
    } catch (error) {
        console.error("❌ Error fetching city by ID: ", error);
        return null;
    }
};

export const getCityByName = async (name: string) => {
    const db = getDB();
    try {
        const city = await db.getFirstAsync('SELECT * FROM cities WHERE name = ?', name);
        return city;
    } catch (error) {
        console.error("❌ Error fetching city by name: ", error);
        return null;
    }
};

export const searchCities = async (query: string) => {
    const db = getDB();
    try {
        const cities = await db.getAllAsync(
            'SELECT * FROM cities WHERE name LIKE ? OR country LIKE ? ORDER BY name ASC',
            `%${query}%`, `%${query}%`
        );
        console.log('✅ Cities search results:', cities.length);
        return cities;
    } catch (error) {
        console.error("❌ Error searching cities: ", error);
        return [];
    }
};

export const getCitiesByCountry = async (country: string) => {
    const db = getDB();
    try {
        const cities = await db.getAllAsync(
            'SELECT * FROM cities WHERE country = ? ORDER BY name ASC',
            country
        );
        return cities;
    } catch (error) {
        console.error("❌ Error fetching cities by country: ", error);
        return [];
    }
};

export const updateCity = async (cityId: string, cityData: any) => {
    const db = getDB();
    try {
        await db.runAsync(
            `UPDATE cities SET name = ?, country = ?, latitude = ?, longitude = ?, population = ?
             WHERE city_id = ?`,
            cityData.name, cityData.country, cityData.latitude, cityData.longitude, cityData.population, cityId
        );
        console.log("✅ City updated successfully");
    } catch (error) {
        console.error("❌ Error updating city: ", error);
        throw error;
    }
};

export const deleteCityById = async (cityId: string) => {
    const db = getDB();
    try {
        const result = await db.runAsync('DELETE FROM cities WHERE city_id = ?', cityId);
        console.log(`✅ City with ID ${cityId} deleted. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error deleting city: ", error);
        throw error;
    }
};

export const deleteAllCities = async () => {
    const db = getDB();
    try {
        await db.runAsync('DELETE FROM cities');
        console.log('✅ All cities deleted');
    } catch (error) {
        console.error("❌ Error deleting all cities:", error);
        throw error;
    }
}; 