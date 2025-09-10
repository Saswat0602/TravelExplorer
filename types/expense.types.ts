// Expense-related types for the Travel Explorer app

export interface ExpenseCategory {
  id: number;
  name: string;
  icon: string;
  color: string;
  createdAt: string;
}

export interface Expense {
  id: number;
  tripId: number;
  categoryId: number;
  amount: number;
  currency: string;
  description?: string;
  date: string;
  location?: string;
  receiptUrl?: string;
  createdAt: string;
  updatedAt: string;
  // Joined fields
  categoryName?: string;
  categoryIcon?: string;
  categoryColor?: string;
  tripName?: string;
  destination?: string;
}

export interface ExpenseSummary {
  totalExpenses: number;
  totalAmount: number;
  averageAmount: number;
  minAmount: number;
  maxAmount: number;
  firstExpenseDate?: string;
  lastExpenseDate?: string;
}

export interface ExpenseCategorySummary {
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  expenseCount: number;
  totalAmount: number;
  averageAmount: number;
}

export interface UserExpenseSummary {
  totalExpenses: number;
  totalAmount: number;
  tripsWithExpenses: number;
}

export interface ExpenseFormData {
  categoryId: number;
  amount: string;
  currency: string;
  description: string;
  date: string;
  location: string;
}

// Expense state for Redux
export interface ExpensesState {
  expenses: Expense[];
  categories: ExpenseCategory[];
  currentTripExpenses: Expense[];
  expenseSummary: ExpenseSummary | null;
  categorySummary: ExpenseCategorySummary[];
  userExpenseSummary: UserExpenseSummary | null;
  isLoading: boolean;
  error: string | null;
}

// Currency options
export const CURRENCY_OPTIONS = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
];

// Default expense categories
export const DEFAULT_EXPENSE_CATEGORIES = [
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
