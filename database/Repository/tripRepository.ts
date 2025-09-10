import { databaseManager } from '../db';

export const createTripTable = async () => {
    const db = await databaseManager.getConnection();
    try {
        // First, drop the table if it exists to ensure clean creation
        await db.execAsync(`DROP TABLE IF EXISTS trips;`);
        
        // Create the table with complete schema
        await db.execAsync(`
            CREATE TABLE trips (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                description TEXT,
                destination TEXT NOT NULL,
                start_location TEXT NOT NULL,
                start_date DATE,
                end_date DATE,
                duration INTEGER NOT NULL,
                people INTEGER NOT NULL,
                budget REAL,
                total_budget REAL,
                status TEXT DEFAULT 'planning',
                preferences TEXT,
                interests TEXT,
                trip_plan_data TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            );
        `);
        
        console.log("✅ Table 'trips' created successfully with complete schema");
    } catch (error) {
        console.error("❌ Error creating trips table: ", error);
        throw error;
    }
};

export const createTripPlacesTable = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS trip_places (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                trip_id INTEGER NOT NULL,
                place_id TEXT NOT NULL,
                day_number INTEGER,
                order_index INTEGER,
                notes TEXT,
                visit_duration INTEGER,
                FOREIGN KEY (trip_id) REFERENCES trips (id),
                FOREIGN KEY (place_id) REFERENCES places (place_id)
            );
        `);
        console.log("✅ Table 'trip_places' created successfully");
    } catch (error) {
        console.error("❌ Error creating trip_places table: ", error);
    }
};

export const createTrip = async (trip: any) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync(
            `INSERT INTO trips (user_id, name, description, destination, start_location, start_date, end_date, duration, people, budget, total_budget, status, preferences, interests, trip_plan_data)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            trip.userId, trip.name, trip.description, trip.destination, trip.startLocation, trip.startDate, trip.endDate, trip.duration, trip.people, trip.budget, trip.totalBudget, trip.status, trip.preferences, trip.interests, trip.tripPlanData
        );
        console.log('✅ Trip created with ID:', result.lastInsertRowId);
        return result.lastInsertRowId;
    } catch (error) {
        console.error("❌ Error creating trip: ", error);
        throw error;
    }
};

export const getAllTrips = async (sortBy: 'created_at' | 'start_date' | 'name' | 'total_budget' = 'created_at', sortOrder: 'ASC' | 'DESC' = 'DESC') => {
    const db = await databaseManager.getConnection();
    try {
        const trips = await db.getAllAsync(`SELECT * FROM trips ORDER BY ${sortBy} ${sortOrder}`);
        console.log('✅ All trips fetched:', trips.length);
        return trips;
    } catch (error) {
        console.error("❌ Error fetching trips: ", error);
        return [];
    }
};

export const getTripsByUser = async (userId: number, sortBy: 'created_at' | 'start_date' | 'name' | 'total_budget' = 'created_at', sortOrder: 'ASC' | 'DESC' = 'DESC') => {
    const db = await databaseManager.getConnection();
    try {
        const trips = await db.getAllAsync(
            `SELECT * FROM trips WHERE user_id = ? ORDER BY ${sortBy} ${sortOrder}`,
            userId
        );
        return trips;
    } catch (error) {
        console.error("❌ Error fetching trips by user: ", error);
        return [];
    }
};

export const getTripById = async (tripId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const trip = await db.getFirstAsync('SELECT * FROM trips WHERE id = ?', tripId);
        return trip;
    } catch (error) {
        console.error("❌ Error fetching trip by ID: ", error);
        return null;
    }
};

export const getUserTripsByStatus = async (userId: number, status: string) => {
    const db = await databaseManager.getConnection();
    try {
        const trips = await db.getAllAsync(
            'SELECT * FROM trips WHERE user_id = ? AND status = ? ORDER BY created_at DESC',
            userId, status
        );
        return trips;
    } catch (error) {
        console.error("❌ Error fetching trips by status: ", error);
        return [];
    }
};

export const updateTrip = async (trip: any) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            `UPDATE trips SET name = ?, description = ?, destination = ?, start_location = ?, start_date = ?, end_date = ?, duration = ?, people = ?, budget = ?, total_budget = ?, status = ?, preferences = ?, interests = ?, trip_plan_data = ?, updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            trip.name, trip.description, trip.destination, trip.startLocation, trip.startDate, trip.endDate, trip.duration, trip.people, trip.budget, trip.totalBudget, trip.status, trip.preferences, trip.interests, trip.tripPlanData, trip.id
        );
        console.log("✅ Trip updated successfully");
    } catch (error) {
        console.error("❌ Error updating trip: ", error);
        throw error;
    }
};

export const deleteTrip = async (tripId: number) => {
    const db = await databaseManager.getConnection();
    try {
        // First delete related trip places
        await db.runAsync('DELETE FROM trip_places WHERE trip_id = ?', tripId);
        // Then delete the trip
        const result = await db.runAsync('DELETE FROM trips WHERE id = ?', tripId);
        console.log(`✅ Trip with ID ${tripId} deleted. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error deleting trip: ", error);
        throw error;
    }
};

export const addPlaceToTrip = async (tripId: number, placeId: string, dayNumber: number, orderIndex: number, notes?: string, visitDuration?: number) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            'INSERT INTO trip_places (trip_id, place_id, day_number, order_index, notes, visit_duration) VALUES (?, ?, ?, ?, ?, ?)',
            tripId, placeId, dayNumber, orderIndex, notes || null, visitDuration || null
        );
        console.log('✅ Place added to trip successfully');
    } catch (error) {
        console.error("❌ Error adding place to trip: ", error);
        throw error;
    }
};

export const getTripPlaces = async (tripId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const places = await db.getAllAsync(
            'SELECT * FROM trip_places WHERE trip_id = ? ORDER BY day_number, order_index',
            tripId
        );
        return places;
    } catch (error) {
        console.error("❌ Error getting trip places: ", error);
        return [];
    }
};

export const removePlaceFromTrip = async (tripId: number, placeId: string) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync(
            'DELETE FROM trip_places WHERE trip_id = ? AND place_id = ?',
            tripId, placeId
        );
        console.log(`✅ Place removed from trip. Rows affected: ${result.changes}`);
    } catch (error) {
        console.error("❌ Error removing place from trip: ", error);
        throw error;
    }
};

export const updateTripPlace = async (tripId: number, placeId: string, dayNumber: number, orderIndex: number, notes?: string, visitDuration?: number) => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync(
            `UPDATE trip_places SET day_number = ?, order_index = ?, notes = ?, visit_duration = ?
             WHERE trip_id = ? AND place_id = ?`,
            dayNumber, orderIndex, notes || null, visitDuration || null, tripId, placeId
        );
        console.log("✅ Trip place updated successfully");
    } catch (error) {
        console.error("❌ Error updating trip place: ", error);
        throw error;
    }
};

export const searchTrips = async (searchTerm: string, sortBy: 'created_at' | 'start_date' | 'name' | 'total_budget' = 'created_at', sortOrder: 'ASC' | 'DESC' = 'DESC') => {
    const db = await databaseManager.getConnection();
    try {
        const trips = await db.getAllAsync(
            `SELECT * FROM trips WHERE name LIKE ? OR destination LIKE ? OR description LIKE ? ORDER BY ${sortBy} ${sortOrder}`,
            `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`
        );
        return trips;
    } catch (error) {
        console.error("❌ Error searching trips: ", error);
        return [];
    }
};

export const getTripsByStatus = async (status: string, sortBy: 'created_at' | 'start_date' | 'name' | 'total_budget' = 'created_at', sortOrder: 'ASC' | 'DESC' = 'DESC') => {
    const db = await databaseManager.getConnection();
    try {
        const trips = await db.getAllAsync(
            `SELECT * FROM trips WHERE status = ? ORDER BY ${sortBy} ${sortOrder}`,
            status
        );
        return trips;
    } catch (error) {
        console.error("❌ Error fetching trips by status: ", error);
        return [];
    }
};

export const deleteAllTrips = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.runAsync('DELETE FROM trip_places');
        await db.runAsync('DELETE FROM trips');
        console.log('✅ All trips deleted');
    } catch (error) {
        console.error("❌ Error deleting all trips:", error);
        throw error;
    }
}; 