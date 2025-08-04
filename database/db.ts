import * as SQLite from 'expo-sqlite';

let db: any = null;

export const setDatabaseConfig = async (dbname: string) => {
    try {
        db = await SQLite.openDatabaseAsync(dbname);

        const tables = await db.getAllAsync(
            "SELECT name FROM sqlite_master WHERE type='table';"
        );

    } catch (error) {
        console.error("❌ Error setting database config:", error);
    }
};

export const getDB = (): SQLite.SQLiteDatabase => {
    if (!db) throw new Error("Database not initialized. Call setDatabaseConfig first.");
    return db;
};
