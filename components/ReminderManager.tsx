import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { calendarService } from '../services/calendarService';
import { TripReminder } from '../types/calendar.types';

interface ReminderManagerProps {
    trip: {
        id: number;
        name: string;
        destination: string;
        startDate: string;
        endDate: string;
    };
    onReminderCreated?: (reminder: TripReminder) => void;
}

export const ReminderManager: React.FC<ReminderManagerProps> = ({
    trip,
    onReminderCreated,
}) => {
    const theme = useTheme();
    const [reminders, setReminders] = useState<TripReminder[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        generateDefaultReminders();
    }, [trip]);

    const generateDefaultReminders = () => {
        const startDate = new Date(trip.startDate);
        const defaultReminders: TripReminder[] = [
            {
                id: `booking_${trip.id}`,
                tripId: trip.id,
                title: 'Book Accommodations',
                date: new Date(startDate.getTime() - 7 * 24 * 60 * 60 * 1000), // 7 days before
                type: 'booking',
                isCompleted: false,
                description: 'Time to book your hotels and accommodations',
            },
            {
                id: `packing_${trip.id}`,
                tripId: trip.id,
                title: 'Pack Your Bags',
                date: new Date(startDate.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days before
                type: 'packing',
                isCompleted: false,
                description: 'Don\'t forget to pack everything you need',
            },
            {
                id: `checkin_${trip.id}`,
                tripId: trip.id,
                title: 'Check-in Online',
                date: new Date(startDate.getTime() - 24 * 60 * 60 * 1000), // 1 day before
                type: 'check_in',
                isCompleted: false,
                description: 'Check-in for your flights online',
            },
        ];

        setReminders(defaultReminders);
    };

    const createReminder = async (reminder: Omit<TripReminder, 'id'>) => {
        try {
            setIsLoading(true);
            
            const eventId = await calendarService.createTripEvent({
                tripId: reminder.tripId,
                tripName: trip.name,
                title: `🔔 ${reminder.title}`,
                startDate: reminder.date,
                endDate: new Date(reminder.date.getTime() + 60 * 60 * 1000), // 1 hour
                location: trip.destination,
                notes: reminder.description,
                eventType: 'custom',
                alarms: [{
                    relativeOffset: 0,
                    method: 1, // ALERT
                }],
            });

            if (eventId) {
                const newReminder: TripReminder = {
                    ...reminder,
                    id: eventId,
                };
                
                setReminders(prev => [...prev, newReminder]);
                onReminderCreated?.(newReminder);
                
                Alert.alert('Reminder Created', 'Your reminder has been added to your calendar');
            }
        } catch (error) {
            console.error('Error creating reminder:', error);
            Alert.alert('Error', 'Failed to create reminder');
        } finally {
            setIsLoading(false);
        }
    };

    const toggleReminderCompletion = (reminderId: string) => {
        setReminders(prev => 
            prev.map(reminder => 
                reminder.id === reminderId 
                    ? { ...reminder, isCompleted: !reminder.isCompleted }
                    : reminder
            )
        );
    };

    const deleteReminder = async (reminderId: string) => {
        try {
            const success = await calendarService.deleteTripEvent(reminderId);
            if (success) {
                setReminders(prev => prev.filter(r => r.id !== reminderId));
                Alert.alert('Reminder Deleted', 'Reminder has been removed from your calendar');
            }
        } catch (error) {
            console.error('Error deleting reminder:', error);
            Alert.alert('Error', 'Failed to delete reminder');
        }
    };

    const getReminderIcon = (type: string) => {
        switch (type) {
            case 'booking':
                return 'calendar';
            case 'packing':
                return 'bag';
            case 'check_in':
                return 'airplane';
            case 'custom':
                return 'alarm';
            default:
                return 'ellipse';
        }
    };

    const getReminderColor = (type: string) => {
        switch (type) {
            case 'booking':
                return '#2196F3';
            case 'packing':
                return '#FF9800';
            case 'check_in':
                return '#4CAF50';
            case 'custom':
                return '#9C27B0';
            default:
                return '#607D8B';
        }
    };

    const formatReminderDate = (date: Date) => {
        const now = new Date();
        const diffTime = date.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            return `${Math.abs(diffDays)} days ago`;
        } else if (diffDays === 0) {
            return 'Today';
        } else if (diffDays === 1) {
            return 'Tomorrow';
        } else if (diffDays <= 7) {
            return `In ${diffDays} days`;
        } else {
            return date.toLocaleDateString();
        }
    };

    const renderReminder = ({ item }: { item: TripReminder }) => (
        <View style={[styles.reminderItem, { backgroundColor: theme.surface }]}>
            <View style={styles.reminderContent}>
                <View style={styles.reminderHeader}>
                    <View style={[
                        styles.reminderIcon,
                        { backgroundColor: getReminderColor(item.type) }
                    ]}>
                        <Ionicons 
                            name={getReminderIcon(item.type) as any} 
                            size={20} 
                            color="white" 
                        />
                    </View>
                    <View style={styles.reminderInfo}>
                        <Text style={[
                            styles.reminderTitle, 
                            { color: theme.text },
                            item.isCompleted && styles.completedText
                        ]}>
                            {item.title}
                        </Text>
                        <Text style={[styles.reminderDate, { color: theme.textSecondary }]}>
                            {formatReminderDate(item.date)}
                        </Text>
                        {item.description && (
                            <Text style={[styles.reminderDescription, { color: theme.textSecondary }]}>
                                {item.description}
                            </Text>
                        )}
                    </View>
                    <View style={styles.reminderActions}>
                        <TouchableOpacity
                            style={[
                                styles.actionButton,
                                { backgroundColor: item.isCompleted ? theme.success : theme.tint }
                            ]}
                            onPress={() => toggleReminderCompletion(item.id)}
                        >
                            <Ionicons 
                                name={item.isCompleted ? "checkmark" : "ellipse-outline"} 
                                size={20} 
                                color="white" 
                            />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionButton, { backgroundColor: theme.error }]}
                            onPress={() => deleteReminder(item.id)}
                        >
                            <Ionicons name="trash" size={16} color="white" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );

    const addCustomReminder = () => {
        Alert.prompt(
            'Add Custom Reminder',
            'Enter reminder title:',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Add',
                    onPress: (title) => {
                        if (title && title.trim()) {
                            const customReminder: Omit<TripReminder, 'id'> = {
                                tripId: trip.id,
                                title: title.trim(),
                                date: new Date(trip.startDate),
                                type: 'custom',
                                isCompleted: false,
                                description: 'Custom reminder for your trip',
                            };
                            createReminder(customReminder);
                        }
                    },
                },
            ]
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: theme.text }]}>
                    Trip Reminders
                </Text>
                <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: theme.tint }]}
                    onPress={addCustomReminder}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color="white" />
                    ) : (
                        <Ionicons name="add" size={20} color="white" />
                    )}
                </TouchableOpacity>
            </View>

            <FlatList
                data={reminders}
                renderItem={renderReminder}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.remindersList}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.1)',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    addButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    remindersList: {
        padding: 20,
    },
    reminderItem: {
        marginBottom: 12,
        borderRadius: 12,
        padding: 16,
    },
    reminderContent: {
        flex: 1,
    },
    reminderHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    reminderIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    reminderInfo: {
        flex: 1,
        marginRight: 12,
    },
    reminderTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    completedText: {
        textDecorationLine: 'line-through',
        opacity: 0.6,
    },
    reminderDate: {
        fontSize: 14,
        marginBottom: 4,
    },
    reminderDescription: {
        fontSize: 12,
        lineHeight: 16,
    },
    reminderActions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
