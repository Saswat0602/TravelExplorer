import { databaseManager } from '../db';

export const createAppSettingsTable = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS app_settings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                theme TEXT DEFAULT 'light',
                notifications_enabled BOOLEAN DEFAULT 1,
                location_enabled BOOLEAN DEFAULT 1,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            );
        `);
        console.log("✅ Table 'app_settings' created successfully");
    } catch (error) {
        console.error("❌ Error creating app_settings table: ", error);
    }
};

export const saveAppSettings = async (userId: number, settings: any) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            `INSERT OR REPLACE INTO app_settings (user_id, theme, notifications_enabled, location_enabled)
             VALUES (?, ?, ?, ?)`,
            userId, settings.theme, settings.notificationsEnabled, settings.locationEnabled
        );
        console.log('✅ App settings saved successfully');
    } catch (error) {
        console.error("❌ Error saving app settings: ", error);
        throw error;
    }
};

export const getAppSettingsByUser = async (userId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const settings = await db.getFirstAsync(
            'SELECT * FROM app_settings WHERE user_id = ?',
            userId
        );
        return settings;
    } catch (error) {
        console.error("❌ Error getting app settings: ", error);
        return null;
    }
};

export const updateAppTheme = async (userId: number, theme: string) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            `INSERT OR REPLACE INTO app_settings (user_id, theme, notifications_enabled, location_enabled)
             VALUES (?, ?, 
                COALESCE((SELECT notifications_enabled FROM app_settings WHERE user_id = ?), 1),
                COALESCE((SELECT location_enabled FROM app_settings WHERE user_id = ?), 1)
             )`,
            userId, theme, userId, userId
        );
        console.log('✅ App theme updated successfully');
    } catch (error) {
        console.error("❌ Error updating app theme: ", error);
        throw error;
    }
};

export const updateNotificationSettings = async (userId: number, notificationsEnabled: boolean) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            `INSERT OR REPLACE INTO app_settings (user_id, theme, notifications_enabled, location_enabled)
             VALUES (?, 
                COALESCE((SELECT theme FROM app_settings WHERE user_id = ?), 'light'),
                ?, 
                COALESCE((SELECT location_enabled FROM app_settings WHERE user_id = ?), 1)
             )`,
            userId, userId, notificationsEnabled, userId
        );
        console.log('✅ Notification settings updated successfully');
    } catch (error) {
        console.error("❌ Error updating notification settings: ", error);
        throw error;
    }
};

export const updateLocationSettings = async (userId: number, locationEnabled: boolean) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            `INSERT OR REPLACE INTO app_settings (user_id, theme, notifications_enabled, location_enabled)
             VALUES (?, 
                COALESCE((SELECT theme FROM app_settings WHERE user_id = ?), 'light'),
                COALESCE((SELECT notifications_enabled FROM app_settings WHERE user_id = ?), 1),
                ?
             )`,
            userId, userId, userId, locationEnabled
        );
        console.log('✅ Location settings updated successfully');
    } catch (error) {
        console.error("❌ Error updating location settings: ", error);
        throw error;
    }
};

export const getAllAppSettings = async () => {
    const db = await databaseManager.getConnection();
    try {
        const settings = await db.getAllAsync('SELECT * FROM app_settings ORDER BY updated_at DESC');
        console.log('✅ All app settings fetched:', settings.length);
        return settings;
    } catch (error) {
        console.error("❌ Error fetching all app settings: ", error);
        return [];
    }
};

export const deleteAppSettingsByUser = async (userId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync('DELETE FROM app_settings WHERE user_id = ?', userId);
        console.log(`✅ App settings for user ${userId} deleted. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error deleting app settings: ", error);
        throw error;
    }
};

export const deleteAllAppSettings = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync('DELETE FROM app_settings');
        console.log('✅ All app settings deleted');
    } catch (error) {
        console.error("❌ Error deleting all app settings:", error);
        throw error;
    }
}; 