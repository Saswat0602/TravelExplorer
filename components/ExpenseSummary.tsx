import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import {
    getAllExpenses,
    getTotalExpensesForUser
} from '../database/Repository/expenseRepository';
import { useTheme } from '../hooks/useThemeColor';
import { Expense, UserExpenseSummary } from '../types/expense.types';

interface ExpenseSummaryProps {
    userId: number;
    onExpensePress?: (expense: Expense) => void;
}

export const ExpenseSummary: React.FC<ExpenseSummaryProps> = ({
    userId,
    onExpensePress,
}) => {
    const theme = useTheme();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [userSummary, setUserSummary] = useState<UserExpenseSummary | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadExpenseData();
    }, [userId]);

    const loadExpenseData = async () => {
        try {
            setIsLoading(true);
            const [expensesData, summaryData] = await Promise.all([
                getAllExpenses(userId),
                getTotalExpensesForUser(userId),
            ]);
            
            setExpenses(expensesData);
            setUserSummary(summaryData);
        } catch (error) {
            console.error('Error loading expense data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getTotalAmount = () => {
        return expenses.reduce((total, expense) => total + expense.amount, 0);
    };

    const getExpensesByTrip = () => {
        const tripMap = new Map();
        expenses.forEach(expense => {
            const tripKey = `${expense.tripId}-${expense.tripName}`;
            if (!tripMap.has(tripKey)) {
                tripMap.set(tripKey, {
                    tripId: expense.tripId,
                    tripName: expense.tripName,
                    destination: expense.destination,
                    expenses: [],
                    totalAmount: 0,
                });
            }
            tripMap.get(tripKey).expenses.push(expense);
            tripMap.get(tripKey).totalAmount += expense.amount;
        });
        return Array.from(tripMap.values());
    };

    const getCategoryIcon = (categoryId: number) => {
        const categoryIcons: { [key: number]: string } = {
            1: 'bed',
            2: 'restaurant',
            3: 'car',
            4: 'camera',
            5: 'bag',
            6: 'musical-notes',
            7: 'medical',
            8: 'phone-portrait',
            9: 'ellipsis-horizontal',
        };
        return categoryIcons[categoryId] || 'help-circle';
    };

    const getCategoryColor = (categoryId: number) => {
        const categoryColors: { [key: number]: string } = {
            1: '#4CAF50',
            2: '#FF9800',
            3: '#2196F3',
            4: '#9C27B0',
            5: '#E91E63',
            6: '#FF5722',
            7: '#F44336',
            8: '#607D8B',
            9: '#795548',
        };
        return categoryColors[categoryId] || theme.textSecondary;
    };

    const renderTripExpenseItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={[styles.tripExpenseItem, { backgroundColor: theme.surface }]}
            onPress={() => onExpensePress?.(item.expenses[0])}
        >
            <View style={styles.tripExpenseHeader}>
                <View style={styles.tripInfo}>
                    <Text style={[styles.tripName, { color: theme.text }]} numberOfLines={1}>
                        {item.tripName}
                    </Text>
                    <Text style={[styles.tripDestination, { color: theme.textSecondary }]} numberOfLines={1}>
                        {item.destination}
                    </Text>
                    <Text style={[styles.expenseCount, { color: theme.textSecondary }]}>
                        {item.expenses.length} expenses
                    </Text>
                </View>
                <View style={styles.tripAmount}>
                    <Text style={[styles.amountText, { color: theme.text }]}>
                        ₹ {item.totalAmount.toFixed(2)}
                    </Text>
                    <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderRecentExpenseItem = ({ item }: { item: Expense }) => (
        <TouchableOpacity
            style={[styles.recentExpenseItem, { backgroundColor: theme.surface }]}
            onPress={() => onExpensePress?.(item)}
        >
            <View style={[styles.categoryIcon, { backgroundColor: getCategoryColor(item.categoryId) }]}>
                <Ionicons name={getCategoryIcon(item.categoryId) as any} size={16} color="white" />
            </View>
            <View style={styles.expenseInfo}>
                <Text style={[styles.expenseCategory, { color: theme.text }]} numberOfLines={1}>
                    {item.categoryName}
                </Text>
                <Text style={[styles.expenseDescription, { color: theme.textSecondary }]} numberOfLines={1}>
                    {item.description || 'No description'}
                </Text>
                <Text style={[styles.expenseDate, { color: theme.textSecondary }]}>
                    {new Date(item.date).toLocaleDateString()} • {item.tripName}
                </Text>
            </View>
            <Text style={[styles.amountText, { color: theme.text }]}>
                ₹ {item.amount.toFixed(2)}
            </Text>
        </TouchableOpacity>
    );

    if (isLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.tint} />
                <Text style={[styles.loadingText, { color: theme.text }]}>
                    Loading expense summary...
                </Text>
            </View>
        );
    }

    const tripExpenses = getExpensesByTrip();
    const recentExpenses = expenses.slice(0, 5);

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Total Summary */}
            <View style={[styles.totalSummary, { backgroundColor: theme.surface }]}>
                <View style={styles.summaryRow}>
                    <View style={styles.summaryItem}>
                        <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                            Total Spent
                        </Text>
                        <Text style={[styles.summaryValue, { color: theme.text }]}>
                            ₹ {getTotalAmount().toFixed(2)}
                        </Text>
                    </View>
                    <View style={styles.summaryItem}>
                        <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                            Total Expenses
                        </Text>
                        <Text style={[styles.summaryValue, { color: theme.text }]}>
                            {userSummary?.totalExpenses || 0}
                        </Text>
                    </View>
                </View>
                <View style={styles.summaryRow}>
                    <View style={styles.summaryItem}>
                        <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                            Trips with Expenses
                        </Text>
                        <Text style={[styles.summaryValue, { color: theme.text }]}>
                            {userSummary?.tripsWithExpenses || 0}
                        </Text>
                    </View>
                    <View style={styles.summaryItem}>
                        <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                            Average per Trip
                        </Text>
                        <Text style={[styles.summaryValue, { color: theme.text }]}>
                            ₹ {tripExpenses.length > 0 ? (getTotalAmount() / tripExpenses.length).toFixed(2) : '0.00'}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Expenses by Trip */}
            {tripExpenses.length > 0 && (
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                        Expenses by Trip
                    </Text>
                    <FlatList
                        data={tripExpenses}
                        renderItem={renderTripExpenseItem}
                        keyExtractor={(item) => item.tripId.toString()}
                        showsVerticalScrollIndicator={false}
                        scrollEnabled={false}
                    />
                </View>
            )}

            {/* Recent Expenses */}
            {recentExpenses.length > 0 && (
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                        Recent Expenses
                    </Text>
                    <FlatList
                        data={recentExpenses}
                        renderItem={renderRecentExpenseItem}
                        keyExtractor={(item) => item.id.toString()}
                        showsVerticalScrollIndicator={false}
                        scrollEnabled={false}
                    />
                </View>
            )}

            {/* Empty State */}
            {expenses.length === 0 && (
                <View style={styles.emptyContainer}>
                    <Ionicons name="receipt-outline" size={64} color={theme.textSecondary} />
                    <Text style={[styles.emptyTitle, { color: theme.text }]}>
                        No expenses yet
                    </Text>
                    <Text style={[styles.emptyMessage, { color: theme.textSecondary }]}>
                        Start tracking your trip expenses to see your spending summary here
                    </Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
    },
    totalSummary: {
        margin: 20,
        padding: 20,
        borderRadius: 12,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    summaryItem: {
        flex: 1,
        alignItems: 'center',
    },
    summaryLabel: {
        fontSize: 14,
        marginBottom: 4,
    },
    summaryValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginHorizontal: 20,
        marginBottom: 12,
    },
    tripExpenseItem: {
        marginHorizontal: 20,
        marginBottom: 8,
        padding: 16,
        borderRadius: 12,
    },
    tripExpenseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    tripInfo: {
        flex: 1,
        marginRight: 12,
    },
    tripName: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 2,
    },
    tripDestination: {
        fontSize: 14,
        marginBottom: 2,
    },
    expenseCount: {
        fontSize: 12,
    },
    tripAmount: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    recentExpenseItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginBottom: 8,
        padding: 12,
        borderRadius: 8,
    },
    categoryIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    expenseInfo: {
        flex: 1,
        marginRight: 12,
    },
    expenseCategory: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
    },
    expenseDescription: {
        fontSize: 12,
        marginBottom: 2,
    },
    expenseDate: {
        fontSize: 11,
    },
    amountText: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 40,
        paddingHorizontal: 20,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
        marginBottom: 8,
    },
    emptyMessage: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
});
