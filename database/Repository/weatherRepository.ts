import { databaseManager } from '../db';

export interface WeatherData {
  id?: number;
  location_key: string; // lat_lon or city_name
  location_type: 'coordinates' | 'city';
  current_weather: string; // JSON string
  forecast_data: string; // JSON string
  last_updated: number;
  expires_at: number;
}

export const createWeatherTable = async () => {
  const db = await databaseManager.getConnection();
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS weather_data (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        location_key TEXT UNIQUE NOT NULL,
        location_type TEXT NOT NULL,
        current_weather TEXT NOT NULL,
        forecast_data TEXT NOT NULL,
        last_updated INTEGER NOT NULL,
        expires_at INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ Weather data table created successfully");
  } catch (error) {
    console.error("❌ Error creating weather table: ", error);
  }
};

export const saveWeatherData = async (weatherData: WeatherData): Promise<void> => {
  const db = await databaseManager.getConnection();
  try {
    await db.runAsync(
      `INSERT OR REPLACE INTO weather_data 
       (location_key, location_type, current_weather, forecast_data, last_updated, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      weatherData.location_key,
      weatherData.location_type,
      weatherData.current_weather,
      weatherData.forecast_data,
      weatherData.last_updated,
      weatherData.expires_at
    );
    console.log('✅ Weather data saved for:', weatherData.location_key);
  } catch (error) {
    console.error("❌ Error saving weather data: ", error);
    throw error;
  }
};

export const getWeatherData = async (locationKey: string): Promise<WeatherData | null> => {
  const db = await databaseManager.getConnection();
  try {
    const now = Date.now();
    const result = await db.getFirstAsync(
      `SELECT * FROM weather_data 
       WHERE location_key = ? AND expires_at > ?
       ORDER BY last_updated DESC LIMIT 1`,
      locationKey, now
    );
    
    if (result) {
      console.log('✅ Weather data found for:', locationKey);
      return result as WeatherData;
    }
    
    return null;
  } catch (error) {
    console.error("❌ Error getting weather data: ", error);
    return null;
  }
};

export const getWeatherByCoordinates = async (lat: number, lon: number): Promise<WeatherData | null> => {
  const locationKey = `${lat}_${lon}`;
  return await getWeatherData(locationKey);
};

export const getWeatherByCity = async (cityName: string): Promise<WeatherData | null> => {
  const locationKey = cityName.toLowerCase().replace(/\s+/g, '_');
  return await getWeatherData(locationKey);
};

export const updateWeatherData = async (locationKey: string, weatherData: Partial<WeatherData>): Promise<void> => {
  const db = await databaseManager.getConnection();
  try {
    const updates: string[] = [];
    const values: any[] = [];
    
    if (weatherData.current_weather !== undefined) {
      updates.push('current_weather = ?');
      values.push(weatherData.current_weather);
    }
    
    if (weatherData.forecast_data !== undefined) {
      updates.push('forecast_data = ?');
      values.push(weatherData.forecast_data);
    }
    
    if (weatherData.last_updated !== undefined) {
      updates.push('last_updated = ?');
      values.push(weatherData.last_updated);
    }
    
    if (weatherData.expires_at !== undefined) {
      updates.push('expires_at = ?');
      values.push(weatherData.expires_at);
    }
    
    if (updates.length > 0) {
      values.push(locationKey);
      await db.runAsync(
        `UPDATE weather_data SET ${updates.join(', ')} WHERE location_key = ?`,
        ...values
      );
      console.log('✅ Weather data updated for:', locationKey);
    }
  } catch (error) {
    console.error("❌ Error updating weather data: ", error);
    throw error;
  }
};

export const deleteExpiredWeatherData = async (): Promise<void> => {
  const db = await databaseManager.getConnection();
  try {
    const now = Date.now();
    await db.runAsync('DELETE FROM weather_data WHERE expires_at <= ?', now);
    console.log('✅ Expired weather data cleaned up');
  } catch (error) {
    console.error("❌ Error deleting expired weather data: ", error);
  }
};

export const getAllWeatherData = async (): Promise<WeatherData[]> => {
  const db = await databaseManager.getConnection();
  try {
    const results = await db.getAllAsync('SELECT * FROM weather_data ORDER BY last_updated DESC');
    return results as WeatherData[];
  } catch (error) {
    console.error("❌ Error getting all weather data: ", error);
    return [];
  }
};

export const deleteWeatherData = async (locationKey: string): Promise<void> => {
  const db = await databaseManager.getConnection();
  try {
    await db.runAsync('DELETE FROM weather_data WHERE location_key = ?', locationKey);
    console.log('✅ Weather data deleted for:', locationKey);
  } catch (error) {
    console.error("❌ Error deleting weather data: ", error);
    throw error;
  }
};

export const deleteAllWeatherData = async (): Promise<void> => {
  const db = await databaseManager.getConnection();
  try {
    await db.runAsync('DELETE FROM weather_data');
    console.log('✅ All weather data deleted');
  } catch (error) {
    console.error("❌ Error deleting all weather data: ", error);
    throw error;
  }
}; 