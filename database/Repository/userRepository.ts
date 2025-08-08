import { databaseManager } from '../db';

export const createUserTable = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log("✅ Table 'users' created successfully");
    } catch (error) {
        console.error("❌ Error creating users table: ", error);
    }
};

export const insertUser = async (name: string, email?: string) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync(
            `INSERT INTO users (name, email) VALUES (?, ?)`,
            name, email || null
        );
        console.log('✅ User inserted with ID:', result.lastInsertRowId);
        return result.lastInsertRowId;
    } catch (error) {
        console.error("❌ Error inserting user: ", error);
        throw error;
    }
};

export const getAllUsers = async () => {
    const db = await databaseManager.getConnection();
    try {
        const allUsers = await db.getAllAsync('SELECT * FROM users ORDER BY created_at DESC');
        console.log('✅ All users fetched:', allUsers.length);
        return allUsers;
    } catch (error) {
        console.error("❌ Error fetching users: ", error);
        return [];
    }
};

export const getUserById = async (id: number) => {
    const db = await databaseManager.getConnection();
    try {
        const user = await db.getFirstAsync('SELECT * FROM users WHERE id = ?', id);
        return user;
    } catch (error) {
        console.error("❌ Error fetching user by ID: ", error);
        return null;
    }
};

export const getUserByName = async (name: string) => {
    const db = await databaseManager.getConnection();
    try {
        const user = await db.getFirstAsync('SELECT * FROM users WHERE name = ?', name);
        return user;
    } catch (error) {
        console.error("❌ Error fetching user by name: ", error);
        return null;
    }
};

export const getLatestUser = async () => {
    const db = await databaseManager.getConnection();
    try {
        const user = await db.getFirstAsync('SELECT * FROM users ORDER BY created_at DESC LIMIT 1');
        return user;
    } catch (error) {
        console.error("❌ Error fetching latest user: ", error);
        return null;
    }
};

export const updateUser = async (id: number, name: string, email?: string) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            `UPDATE users SET name = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            name, email || null, id
        );
        console.log("✅ User updated successfully");
    } catch (error) {
        console.error("❌ Error updating user: ", error);
        throw error;
    }
};

export const updateUserName = async (id: number, name: string) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            `UPDATE users SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            name, id
        );
        console.log("✅ User name updated successfully");
    } catch (error) {
        console.error("❌ Error updating user name: ", error);
        throw error;
    }
};

export const deleteUserById = async (userId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync('DELETE FROM users WHERE id = ?', userId);
        console.log(`✅ User with ID ${userId} deleted. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error deleting user: ", error);
        throw error;
    }
};

export const deleteAllUsers = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync('DELETE FROM users');
        console.log('✅ All users deleted');
    } catch (error) {
        console.error("❌ Error deleting all users:", error);
        throw error;
    }
}; 