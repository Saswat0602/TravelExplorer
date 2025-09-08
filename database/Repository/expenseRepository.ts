import { databaseManager } from '../db';

// Create expense categories table
export const createExpenseCategoriesTable = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS expense_categories (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                icon TEXT NOT NULL,
                color TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log("✅ Table 'expense_categories' created successfully");
    } catch (error) {
        console.error("❌ Error creating expense_categories table: ", error);
    }
};

// Create expenses table
export const createExpensesTable = async () => {
    const db = await databaseManager.getConnection();
    try {
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS expenses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                trip_id INTEGER NOT NULL,
                category_id INTEGER NOT NULL,
                amount REAL NOT NULL,
                currency TEXT DEFAULT 'INR',
                description TEXT,
                date DATE NOT NULL,
                location TEXT,
                receipt_url TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (trip_id) REFERENCES trips (id),
                FOREIGN KEY (category_id) REFERENCES expense_categories (id)
            );
        `);
        console.log("✅ Table 'expenses' created successfully");
    } catch (error) {
        console.error("❌ Error creating expenses table: ", error);
    }
};

// Initialize default expense categories
export const initializeExpenseCategories = async () => {
    const db = await databaseManager.getConnection();
    try {
        const categories = [
            { name: 'Accommodation', icon: 'bed', color: '#4CAF50' },
            { name: 'Food & Dining', icon: 'restaurant', color: '#FF9800' },
            { name: 'Transportation', icon: 'car', color: '#2196F3' },
            { name: 'Activities', icon: 'camera', color: '#9C27B0' },
            { name: 'Shopping', icon: 'bag', color: '#E91E63' },
            { name: 'Entertainment', icon: 'musical-notes', color: '#FF5722' },
            { name: 'Health & Medical', icon: 'medical', color: '#F44336' },
            { name: 'Communication', icon: 'phone-portrait', color: '#607D8B' },
            { name: 'Miscellaneous', icon: 'ellipsis-horizontal', color: '#795548' }
        ];

        for (const category of categories) {
            await db.runAsync(
                `INSERT OR IGNORE INTO expense_categories (name, icon, color) VALUES (?, ?, ?)`,
                category.name, category.icon, category.color
            );
        }
        console.log("✅ Expense categories initialized successfully");
    } catch (error) {
        console.error("❌ Error initializing expense categories: ", error);
    }
};

// Add expense
export const addExpense = async (expense: {
    tripId: number;
    categoryId: number;
    amount: number;
    currency?: string;
    description?: string;
    date: string;
    location?: string;
    receiptUrl?: string;
}) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync(
            `INSERT INTO expenses (trip_id, category_id, amount, currency, description, date, location, receipt_url)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            expense.tripId, expense.categoryId, expense.amount, expense.currency || 'INR',
            expense.description, expense.date, expense.location, expense.receiptUrl
        );
        console.log('✅ Expense added successfully:', result.lastInsertRowId);
        return result.lastInsertRowId;
    } catch (error) {
        console.error("❌ Error adding expense: ", error);
        throw error;
    }
};

// Get expenses by trip
export const getExpensesByTrip = async (tripId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const expenses = await db.getAllAsync(`
            SELECT e.*, ec.name as category_name, ec.icon as category_icon, ec.color as category_color
            FROM expenses e
            JOIN expense_categories ec ON e.category_id = ec.id
            WHERE e.trip_id = ?
            ORDER BY e.date DESC, e.created_at DESC
        `, tripId);
        return expenses;
    } catch (error) {
        console.error("❌ Error fetching expenses by trip: ", error);
        return [];
    }
};

// Get all expenses for user
export const getAllExpenses = async (userId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const expenses = await db.getAllAsync(`
            SELECT e.*, ec.name as category_name, ec.icon as category_icon, ec.color as category_color,
                   t.name as trip_name, t.destination
            FROM expenses e
            JOIN expense_categories ec ON e.category_id = ec.id
            JOIN trips t ON e.trip_id = t.id
            WHERE t.user_id = ?
            ORDER BY e.date DESC, e.created_at DESC
        `, userId);
        return expenses;
    } catch (error) {
        console.error("❌ Error fetching all expenses: ", error);
        return [];
    }
};

// Get expense categories
export const getExpenseCategories = async () => {
    const db = await databaseManager.getConnection();
    try {
        const categories = await db.getAllAsync('SELECT * FROM expense_categories ORDER BY name ASC');
        return categories;
    } catch (error) {
        console.error("❌ Error fetching expense categories: ", error);
        return [];
    }
};

// Update expense
export const updateExpense = async (expenseId: number, expense: {
    categoryId?: number;
    amount?: number;
    currency?: string;
    description?: string;
    date?: string;
    location?: string;
    receiptUrl?: string;
}) => {
    const db = await databaseManager.getConnection();
    try {
        const fields = [];
        const values = [];

        if (expense.categoryId !== undefined) {
            fields.push('category_id = ?');
            values.push(expense.categoryId);
        }
        if (expense.amount !== undefined) {
            fields.push('amount = ?');
            values.push(expense.amount);
        }
        if (expense.currency !== undefined) {
            fields.push('currency = ?');
            values.push(expense.currency);
        }
        if (expense.description !== undefined) {
            fields.push('description = ?');
            values.push(expense.description);
        }
        if (expense.date !== undefined) {
            fields.push('date = ?');
            values.push(expense.date);
        }
        if (expense.location !== undefined) {
            fields.push('location = ?');
            values.push(expense.location);
        }
        if (expense.receiptUrl !== undefined) {
            fields.push('receipt_url = ?');
            values.push(expense.receiptUrl);
        }

        fields.push('updated_at = CURRENT_TIMESTAMP');
        values.push(expenseId);

        await db.runAsync(
            `UPDATE expenses SET ${fields.join(', ')} WHERE id = ?`,
            ...values
        );
        console.log("✅ Expense updated successfully");
    } catch (error) {
        console.error("❌ Error updating expense: ", error);
        throw error;
    }
};

// Delete expense
export const deleteExpense = async (expenseId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.runAsync('DELETE FROM expenses WHERE id = ?', expenseId);
        console.log(`✅ Expense deleted. Rows affected: ${result.changes}`);
        return result.changes > 0;
    } catch (error) {
        console.error("❌ Error deleting expense: ", error);
        throw error;
    }
};

// Get expense summary by trip
export const getExpenseSummaryByTrip = async (tripId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const summary = await db.getFirstAsync(`
            SELECT 
                COUNT(*) as total_expenses,
                SUM(amount) as total_amount,
                AVG(amount) as average_amount,
                MIN(amount) as min_amount,
                MAX(amount) as max_amount,
                MIN(date) as first_expense_date,
                MAX(date) as last_expense_date
            FROM expenses 
            WHERE trip_id = ?
        `, tripId);
        return summary;
    } catch (error) {
        console.error("❌ Error fetching expense summary: ", error);
        return null;
    }
};

// Get expense summary by category for trip
export const getExpenseSummaryByCategory = async (tripId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const summary = await db.getAllAsync(`
            SELECT 
                ec.name as category_name,
                ec.icon as category_icon,
                ec.color as category_color,
                COUNT(e.id) as expense_count,
                SUM(e.amount) as total_amount,
                AVG(e.amount) as average_amount
            FROM expense_categories ec
            LEFT JOIN expenses e ON ec.id = e.category_id AND e.trip_id = ?
            GROUP BY ec.id, ec.name, ec.icon, ec.color
            ORDER BY total_amount DESC
        `, tripId);
        return summary;
    } catch (error) {
        console.error("❌ Error fetching expense summary by category: ", error);
        return [];
    }
};

// Get total expenses for user
export const getTotalExpensesForUser = async (userId: number) => {
    const db = await databaseManager.getConnection();
    try {
        const result = await db.getFirstAsync(`
            SELECT 
                COUNT(e.id) as total_expenses,
                SUM(e.amount) as total_amount,
                COUNT(DISTINCT e.trip_id) as trips_with_expenses
            FROM expenses e
            JOIN trips t ON e.trip_id = t.id
            WHERE t.user_id = ?
        `, userId);
        return result;
    } catch (error) {
        console.error("❌ Error fetching total expenses for user: ", error);
        return null;
    }
};

// Get expenses by date range
export const getExpensesByDateRange = async (userId: number, startDate: string, endDate: string) => {
    const db = await databaseManager.getConnection();
    try {
        const expenses = await db.getAllAsync(`
            SELECT e.*, ec.name as category_name, ec.icon as category_icon, ec.color as category_color,
                   t.name as trip_name, t.destination
            FROM expenses e
            JOIN expense_categories ec ON e.category_id = ec.id
            JOIN trips t ON e.trip_id = t.id
            WHERE t.user_id = ? AND e.date BETWEEN ? AND ?
            ORDER BY e.date DESC, e.created_at DESC
        `, userId, startDate, endDate);
        return expenses;
    } catch (error) {
        console.error("❌ Error fetching expenses by date range: ", error);
        return [];
    }
};
