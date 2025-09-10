import { CityData } from '../../types';
import { databaseManager } from '../db';

// Utility function to generate slug from city name
export const generateCitySlug = (cityName: string, countryName?: string): string => {
    const baseSlug = cityName
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '') // Remove special characters
        .replace(/\s+/g, '-') // Replace spaces with hyphens
        .trim();
    
    if (countryName) {
        const countrySlug = countryName
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')
            .replace(/\s+/g, '-')
            .trim();
        return `${baseSlug}-${countrySlug}`;
    }
    
    return baseSlug;
};

// Optimized city table structure with JSON data and slug
export const createOptimizedCityTable = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS cities_optimized (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                country TEXT NOT NULL,
                data TEXT NOT NULL, -- JSON string containing all city data
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log("✅ Optimized table 'cities_optimized' created successfully");
    } catch (error) {
        console.error("❌ Error creating optimized cities table: ", error);
    }
};

// Store complete city data as JSON with slug
export const storeCityData = async (cityData: CityData) => {
    const db = await databaseManager.getConnection();
    try {
        const slug = generateCitySlug(cityData.name, cityData.country);
        const jsonData = JSON.stringify(cityData);
        
        await db.runAsync(
            `INSERT OR REPLACE INTO cities_optimized (slug, name, country, data, updated_at)
             VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
            slug, cityData.name, cityData.country, jsonData
        );
        console.log('✅ City data stored with slug:', slug);
        return slug;
    } catch (error) {
        console.error("❌ Error storing city data: ", error);
        throw error;
    }
};

// Search cities by generating slug and matching
export const searchCitiesBySlug = async (searchQuery: string) => {
    const db = await databaseManager.getConnection();
    try {
        // Generate slug from search query
        const searchSlug = generateCitySlug(searchQuery);
        
        // Search for exact slug match first
        let cities = await db.getAllAsync(
            'SELECT * FROM cities_optimized WHERE slug = ? ORDER BY name ASC',
            searchSlug
        );
        
        // If no exact match, search for partial slug match
        if (cities.length === 0) {
            cities = await db.getAllAsync(
                'SELECT * FROM cities_optimized WHERE slug LIKE ? OR name LIKE ? OR country LIKE ? ORDER BY name ASC',
                `%${searchSlug}%`, `%${searchQuery}%`, `%${searchQuery}%`
            );
        }
        
        // Parse JSON data for each city
        const parsedCities = cities.map((city: any) => ({
            ...city,
            data: JSON.parse(city.data) as CityData
        }));
        
        console.log('✅ Cities found by slug search:', parsedCities.length);
        return parsedCities;
    } catch (error) {
        console.error("❌ Error searching cities by slug: ", error);
        return [];
    }
};

// Get city by slug
export const getCityBySlug = async (slug: string) => {
    const db = await databaseManager.getConnection();
    try {
        const city = await db.getFirstAsync('SELECT * FROM cities_optimized WHERE slug = ?', slug);
        if (city) {
            return {
                ...city,
                data: JSON.parse((city as any).data)
            };
        }
        return null;
    } catch (error) {
        console.error("❌ Error fetching city by slug: ", error);
        return null;
    }
};

// Get city by name (generates slug internally)
export const getCityByNameOptimized = async (cityName: string, countryName?: string) => {
    const slug = generateCitySlug(cityName, countryName);
    return await getCityBySlug(slug);
};

// Update city data
export const updateCityData = async (slug: string, cityData: any) => {
    const db = await databaseManager.getConnection();
    try {
        const jsonData = JSON.stringify(cityData);
        await db.runAsync(
            `UPDATE cities_optimized SET name = ?, country = ?, data = ?, updated_at = CURRENT_TIMESTAMP
             WHERE slug = ?`,
            cityData.name, cityData.country, jsonData, slug
        );
        console.log("✅ City data updated successfully");
    } catch (error) {
        console.error("❌ Error updating city data: ", error);
        throw error;
    }
};

// Get all cities with parsed data
export const getAllCitiesOptimized = async () => {
    const db = await databaseManager.getConnection();
    try {
        const cities = await db.getAllAsync('SELECT * FROM cities_optimized ORDER BY updated_at DESC');
        const parsedCities = cities.map((city: any) => ({
            ...city,
            data: JSON.parse(city.data)
        }));
        console.log('✅ All optimized cities fetched:', parsedCities.length);
        return parsedCities;
    } catch (error) {
        console.error("❌ Error fetching optimized cities: ", error);
        return [];
    }
};

// Delete city by slug
export const deleteCityBySlug = async (slug: string) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync('DELETE FROM cities_optimized WHERE slug = ?', slug);
        console.log(`✅ City with slug ${slug} deleted. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error deleting city by slug: ", error);
        throw error;
    }
};

// Clear all optimized cities
export const deleteAllOptimizedCities = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync('DELETE FROM cities_optimized');
        console.log('✅ All optimized cities deleted');
    } catch (error) {
        console.error("❌ Error deleting all optimized cities:", error);
        throw error;
    }
};

// Migration function to convert existing cities to optimized format
export const migrateCitiesToOptimized = async () => {
    const db = await databaseManager.getConnection();
    try {
        // Get all existing cities
        const existingCities = await db.getAllAsync('SELECT * FROM cities');
        
        for (const city of existingCities) {
            // Create optimized city data
            const cityData = {
                id: (city as any).city_id,
                name: (city as any).name,
                country: (city as any).country,
                latitude: (city as any).latitude,
                longitude: (city as any).longitude,
                population: (city as any).population,
                originalId: (city as any).id
            };
            
            // Store in optimized table
            await storeCityData(cityData);
        }
        
        console.log(`✅ Migrated ${existingCities.length} cities to optimized format`);
    } catch (error) {
        console.error("❌ Error migrating cities: ", error);
        throw error;
    }
};

export const createCityTable = async () => {
    const db = await databaseManager.getConnection();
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
    const db = await databaseManager.getConnection();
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
    const db = await databaseManager.getConnection();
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
    const db = await databaseManager.getConnection();
    try {
        const city = await db.getFirstAsync('SELECT * FROM cities WHERE city_id = ?', cityId);
        return city;
    } catch (error) {
        console.error("❌ Error fetching city by ID: ", error);
        return null;
    }
};

export const getCityByName = async (name: string) => {
    const db = await databaseManager.getConnection();
    try {
        const city = await db.getFirstAsync('SELECT * FROM cities WHERE name = ?', name);
        return city;
    } catch (error) {
        console.error("❌ Error fetching city by name: ", error);
        return null;
    }
};

export const searchCities = async (query: string) => {
    const db = await databaseManager.getConnection();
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
    const db = await databaseManager.getConnection();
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
    const db = await databaseManager.getConnection();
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
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync('DELETE FROM cities WHERE city_id = ?', cityId);
        console.log(`✅ City with ID ${cityId} deleted. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error deleting city: ", error);
        throw error;
    }
};

export const deleteAllCities = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync('DELETE FROM cities');
        console.log('✅ All cities deleted');
    } catch (error) {
        console.error("❌ Error deleting all cities:", error);
        throw error;
    }
}; 