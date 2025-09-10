import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import {
    addExpense,
    deleteExpense,
    getExpenseCategories,
    getExpensesByTrip,
    getExpenseSummaryByCategory,
    updateExpense
} from '../database/Repository/expenseRepository';
import { useTheme } from '../hooks/useThemeColor';
import { Expense, ExpenseCategory, ExpenseFormData } from '../types/expense.types';

interface ExpenseTrackerProps {
    tripId: number;
    tripName: string;
    onExpenseAdded?: () => void;
    disableFlatList?: boolean; // Add prop to disable internal FlatList
}

export const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({
    tripId,
    tripName,
    onExpenseAdded,
    disableFlatList = false,
}) => {
    const theme = useTheme();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [categories, setCategories] = useState<ExpenseCategory[]>([]);
    const [categorySummary, setCategorySummary] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date());

    const [formData, setFormData] = useState<ExpenseFormData>({
        categoryId: 0,
        amount: '',
        currency: 'INR',
        description: '',
        date: new Date().toISOString().split('T')[0],
        location: '',
    });

    useEffect(() => {
        loadExpenseData();
    }, [tripId]);

    const loadExpenseData = async () => {
        try {
            setIsLoading(true);
            const [expensesData, categoriesData, summaryData] = await Promise.all([
                getExpensesByTrip(tripId),
                getExpenseCategories(),
                getExpenseSummaryByCategory(tripId),
            ]);
            
            setExpenses(expensesData);
            setCategories(categoriesData);
            setCategorySummary(summaryData);
        } catch (error) {
            console.error('Error loading expense data:', error);
            Alert.alert('Error', 'Failed to load expense data');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddExpense = async () => {
        if (!formData.categoryId || !formData.amount || !formData.date) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        try {
            await addExpense({
                tripId,
                categoryId: formData.categoryId,
                amount: parseFloat(formData.amount),
                currency: formData.currency,
                description: formData.description,
                date: formData.date,
                location: formData.location,
            });

            setShowAddModal(false);
            resetForm();
            loadExpenseData();
            onExpenseAdded?.();
            Alert.alert('Success', 'Expense added successfully');
        } catch (error) {
            console.error('Error adding expense:', error);
            Alert.alert('Error', 'Failed to add expense');
        }
    };

    const handleEditExpense = async () => {
        if (!editingExpense || !formData.categoryId || !formData.amount || !formData.date) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        try {
            await updateExpense(editingExpense.id, {
                categoryId: formData.categoryId,
                amount: parseFloat(formData.amount),
                currency: formData.currency,
                description: formData.description,
                date: formData.date,
                location: formData.location,
            });

            setShowEditModal(false);
            setEditingExpense(null);
            resetForm();
            loadExpenseData();
            onExpenseAdded?.();
            Alert.alert('Success', 'Expense updated successfully');
        } catch (error) {
            console.error('Error updating expense:', error);
            Alert.alert('Error', 'Failed to update expense');
        }
    };

    const handleDeleteExpense = async (expenseId: number) => {
        Alert.alert(
            'Delete Expense',
            'Are you sure you want to delete this expense?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteExpense(expenseId);
                            loadExpenseData();
                            onExpenseAdded?.();
                            Alert.alert('Success', 'Expense deleted successfully');
                        } catch (error) {
                            console.error('Error deleting expense:', error);
                            Alert.alert('Error', 'Failed to delete expense');
                        }
                    },
                },
            ]
        );
    };

    const resetForm = () => {
        setFormData({
            categoryId: 0,
            amount: '',
            currency: 'INR',
            description: '',
            date: new Date().toISOString().split('T')[0],
            location: '',
        });
    };

    const openEditModal = (expense: Expense) => {
        setEditingExpense(expense);
        setFormData({
            categoryId: expense.categoryId,
            amount: expense.amount.toString(),
            currency: expense.currency,
            description: expense.description || '',
            date: expense.date,
            location: expense.location || '',
        });
        setShowEditModal(true);
    };

    const getTotalAmount = () => {
        return expenses.reduce((total, expense) => total + expense.amount, 0);
    };

    const getCategoryIcon = (categoryId: number) => {
        const category = categories.find(c => c.id === categoryId);
        return category?.icon || 'help-circle';
    };

    const getCategoryColor = (categoryId: number) => {
        const category = categories.find(c => c.id === categoryId);
        return category?.color || theme.textSecondary;
    };

    const renderExpenseItem = ({ item }: { item: Expense }) => (
        <TouchableOpacity
            style={[styles.expenseItem, { backgroundColor: theme.surface }]}
            onPress={() => openEditModal(item)}
        >
            <View style={styles.expenseHeader}>
                <View style={styles.expenseInfo}>
                    <View style={[styles.categoryIcon, { backgroundColor: getCategoryColor(item.categoryId) }]}>
                        <Ionicons name={getCategoryIcon(item.categoryId) as any} size={20} color="white" />
                    </View>
                    <View style={styles.expenseDetails}>
                        <Text style={[styles.expenseCategory, { color: theme.text }]}>
                            {item.categoryName}
                        </Text>
                        <Text style={[styles.expenseDescription, { color: theme.textSecondary }]} numberOfLines={1}>
                            {item.description || 'No description'}
                        </Text>
                        <Text style={[styles.expenseDate, { color: theme.textSecondary }]}>
                            {new Date(item.date).toLocaleDateString()}
                        </Text>
                    </View>
                </View>
                <View style={styles.expenseAmount}>
                    <Text style={[styles.amountText, { color: theme.text }]}>
                        {item.currency} {item.amount.toFixed(2)}
                    </Text>
                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDeleteExpense(item.id)}
                    >
                        <Ionicons name="trash-outline" size={16} color={theme.error} />
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    const renderCategorySummary = ({ item }: { item: any }) => (
        <View style={[styles.categorySummaryItem, { backgroundColor: theme.surface }]}>
            <View style={[styles.categoryIcon, { backgroundColor: item.category_color }]}>
                <Ionicons name={item.category_icon} size={16} color="white" />
            </View>
            <View style={styles.categorySummaryInfo}>
                <Text style={[styles.categoryName, { color: theme.text }]}>
                    {item.category_name}
                </Text>
                <Text style={[styles.categoryAmount, { color: theme.textSecondary }]}>
                    {item.expense_count} expenses • {item.total_amount?.toFixed(2) || '0.00'}
                </Text>
            </View>
        </View>
    );

    const renderAddExpenseModal = () => (
        <Modal visible={showAddModal} transparent animationType="slide">
            <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: theme.text }]}>
                            Add Expense
                        </Text>
                        <TouchableOpacity onPress={() => setShowAddModal(false)}>
                            <Ionicons name="close" size={24} color={theme.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalBody}>
                        {/* Category Selection */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.text }]}>Category *</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {categories.map((category) => (
                                    <TouchableOpacity
                                        key={category.id}
                                        style={[
                                            styles.categoryOption,
                                            { backgroundColor: category.color },
                                            formData.categoryId === category.id && styles.selectedCategory
                                        ]}
                                        onPress={() => setFormData({ ...formData, categoryId: category.id })}
                                    >
                                        <Ionicons name={category.icon as any} size={20} color="white" />
                                        <Text style={styles.categoryOptionText}>{category.name}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>

                        {/* Amount */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.text }]}>Amount *</Text>
                            <View style={styles.amountInputContainer}>
                                <TextInput
                                    style={[styles.amountInput, { color: theme.text, borderColor: theme.border }]}
                                    placeholder="0.00"
                                    placeholderTextColor={theme.textSecondary}
                                    value={formData.amount}
                                    onChangeText={(text) => setFormData({ ...formData, amount: text })}
                                    keyboardType="numeric"
                                />
                                <Text style={[styles.currencyText, { color: theme.textSecondary }]}>
                                    {formData.currency}
                                </Text>
                            </View>
                        </View>

                        {/* Date */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.text }]}>Date *</Text>
                            <TouchableOpacity
                                style={[styles.dateButton, { backgroundColor: theme.surface, borderColor: theme.border }]}
                                onPress={() => setShowDatePicker(true)}
                            >
                                <Ionicons name="calendar" size={20} color={theme.text} />
                                <Text style={[styles.dateText, { color: theme.text }]}>
                                    {new Date(formData.date).toLocaleDateString()}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Description */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.text }]}>Description</Text>
                            <TextInput
                                style={[styles.textInput, { color: theme.text, borderColor: theme.border }]}
                                placeholder="Enter expense description"
                                placeholderTextColor={theme.textSecondary}
                                value={formData.description}
                                onChangeText={(text) => setFormData({ ...formData, description: text })}
                                multiline
                            />
                        </View>

                        {/* Location */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.text }]}>Location</Text>
                            <TextInput
                                style={[styles.textInput, { color: theme.text, borderColor: theme.border }]}
                                placeholder="Where was this expense?"
                                placeholderTextColor={theme.textSecondary}
                                value={formData.location}
                                onChangeText={(text) => setFormData({ ...formData, location: text })}
                            />
                        </View>
                    </ScrollView>

                    <View style={styles.modalFooter}>
                        <TouchableOpacity
                            style={[styles.cancelButton, { backgroundColor: theme.surface }]}
                            onPress={() => setShowAddModal(false)}
                        >
                            <Text style={[styles.cancelButtonText, { color: theme.text }]}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.saveButton, { backgroundColor: theme.tint }]}
                            onPress={handleAddExpense}
                        >
                            <Text style={styles.saveButtonText}>Add Expense</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );

    const renderEditExpenseModal = () => (
        <Modal visible={showEditModal} transparent animationType="slide">
            <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: theme.text }]}>
                            Edit Expense
                        </Text>
                        <TouchableOpacity onPress={() => setShowEditModal(false)}>
                            <Ionicons name="close" size={24} color={theme.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalBody}>
                        {/* Same form fields as add modal */}
                        {/* Category Selection */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.text }]}>Category *</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {categories.map((category) => (
                                    <TouchableOpacity
                                        key={category.id}
                                        style={[
                                            styles.categoryOption,
                                            { backgroundColor: category.color },
                                            formData.categoryId === category.id && styles.selectedCategory
                                        ]}
                                        onPress={() => setFormData({ ...formData, categoryId: category.id })}
                                    >
                                        <Ionicons name={category.icon as any} size={20} color="white" />
                                        <Text style={styles.categoryOptionText}>{category.name}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>

                        {/* Amount */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.text }]}>Amount *</Text>
                            <View style={styles.amountInputContainer}>
                                <TextInput
                                    style={[styles.amountInput, { color: theme.text, borderColor: theme.border }]}
                                    placeholder="0.00"
                                    placeholderTextColor={theme.textSecondary}
                                    value={formData.amount}
                                    onChangeText={(text) => setFormData({ ...formData, amount: text })}
                                    keyboardType="numeric"
                                />
                                <Text style={[styles.currencyText, { color: theme.textSecondary }]}>
                                    {formData.currency}
                                </Text>
                            </View>
                        </View>

                        {/* Date */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.text }]}>Date *</Text>
                            <TouchableOpacity
                                style={[styles.dateButton, { backgroundColor: theme.surface, borderColor: theme.border }]}
                                onPress={() => setShowDatePicker(true)}
                            >
                                <Ionicons name="calendar" size={20} color={theme.text} />
                                <Text style={[styles.dateText, { color: theme.text }]}>
                                    {new Date(formData.date).toLocaleDateString()}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Description */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.text }]}>Description</Text>
                            <TextInput
                                style={[styles.textInput, { color: theme.text, borderColor: theme.border }]}
                                placeholder="Enter expense description"
                                placeholderTextColor={theme.textSecondary}
                                value={formData.description}
                                onChangeText={(text) => setFormData({ ...formData, description: text })}
                                multiline
                            />
                        </View>

                        {/* Location */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: theme.text }]}>Location</Text>
                            <TextInput
                                style={[styles.textInput, { color: theme.text, borderColor: theme.border }]}
                                placeholder="Where was this expense?"
                                placeholderTextColor={theme.textSecondary}
                                value={formData.location}
                                onChangeText={(text) => setFormData({ ...formData, location: text })}
                            />
                        </View>
                    </ScrollView>

                    <View style={styles.modalFooter}>
                        <TouchableOpacity
                            style={[styles.cancelButton, { backgroundColor: theme.surface }]}
                            onPress={() => setShowEditModal(false)}
                        >
                            <Text style={[styles.cancelButtonText, { color: theme.text }]}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.saveButton, { backgroundColor: theme.tint }]}
                            onPress={handleEditExpense}
                        >
                            <Text style={styles.saveButtonText}>Update Expense</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );

    if (isLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.tint} />
                <Text style={[styles.loadingText, { color: theme.text }]}>
                    Loading expenses...
                </Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: theme.text }]}>
                    Expenses for {tripName}
                </Text>
                <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: theme.tint }]}
                    onPress={() => setShowAddModal(true)}
                >
                    <Ionicons name="add" size={20} color="white" />
                    <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
            </View>

            {/* Total Amount */}
            <View style={[styles.totalContainer, { backgroundColor: theme.surface }]}>
                <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Total Spent</Text>
                <Text style={[styles.totalAmount, { color: theme.text }]}>
                    ₹ {getTotalAmount().toFixed(2)}
                </Text>
            </View>

            {/* Category Summary */}
            {categorySummary.length > 0 && (
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>By Category</Text>
                    <FlatList
                        data={categorySummary.filter(item => item.expense_count > 0)}
                        renderItem={renderCategorySummary}
                        keyExtractor={(item) => item.category_name}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categorySummaryList}
                    />
                </View>
            )}

            {/* Expenses List */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    Recent Expenses ({expenses.length})
                </Text>
                {disableFlatList ? (
                    <View>
                        {expenses.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <Ionicons name="receipt-outline" size={64} color={theme.textSecondary} />
                                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                                    No expenses yet
                                </Text>
                                <Text style={[styles.emptyMessage, { color: theme.textSecondary }]}>
                                    Start tracking your trip expenses
                                </Text>
                            </View>
                        ) : (
                            expenses.map((expense) => (
                                <View key={expense.id}>
                                    {renderExpenseItem({ item: expense, index: expenses.indexOf(expense) })}
                                </View>
                            ))
                        )}
                    </View>
                ) : (
                    <FlatList
                        data={expenses}
                        renderItem={renderExpenseItem}
                        keyExtractor={(item) => item.id.toString()}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Ionicons name="receipt-outline" size={64} color={theme.textSecondary} />
                                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                                    No expenses yet
                                </Text>
                                <Text style={[styles.emptyMessage, { color: theme.textSecondary }]}>
                                    Start tracking your trip expenses
                                </Text>
                            </View>
                        }
                    />
                )}
            </View>

            {/* Modals */}
            {renderAddExpenseModal()}
            {renderEditExpenseModal()}

            {/* Date Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, date) => {
                        setShowDatePicker(false);
                        if (date) {
                            setSelectedDate(date);
                            setFormData({ ...formData, date: date.toISOString().split('T')[0] });
                        }
                    }}
                />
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        flex: 1,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    addButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 4,
    },
    totalContainer: {
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 14,
        marginBottom: 4,
    },
    totalAmount: {
        fontSize: 28,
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
    categorySummaryList: {
        paddingHorizontal: 20,
    },
    categorySummaryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 8,
        marginRight: 12,
        minWidth: 120,
    },
    categoryIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    categorySummaryInfo: {
        flex: 1,
    },
    categoryName: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
    },
    categoryAmount: {
        fontSize: 12,
    },
    expenseItem: {
        marginHorizontal: 20,
        marginBottom: 8,
        padding: 16,
        borderRadius: 12,
    },
    expenseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    expenseInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    expenseDetails: {
        marginLeft: 12,
        flex: 1,
    },
    expenseCategory: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 2,
    },
    expenseDescription: {
        fontSize: 14,
        marginBottom: 2,
    },
    expenseDate: {
        fontSize: 12,
    },
    expenseAmount: {
        alignItems: 'flex-end',
    },
    amountText: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    deleteButton: {
        padding: 4,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 40,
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
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.1)',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    modalBody: {
        padding: 20,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    categoryOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
    },
    selectedCategory: {
        borderWidth: 2,
        borderColor: 'white',
    },
    categoryOptionText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 6,
    },
    amountInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    amountInput: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        fontSize: 16,
        marginRight: 8,
    },
    currencyText: {
        fontSize: 16,
        fontWeight: '600',
    },
    dateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
    },
    dateText: {
        fontSize: 16,
        marginLeft: 8,
    },
    textInput: {
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        fontSize: 16,
        minHeight: 44,
    },
    modalFooter: {
        flexDirection: 'row',
        padding: 20,
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
    saveButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    saveButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});
