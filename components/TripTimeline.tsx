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
import { useTheme } from '../hooks/useThemeColor';
import { calendarService } from '../services/calendarService';
import { TimelineEvent, TripTimeline as TripTimelineType } from '../types/calendar.types';

interface TripTimelineProps {
    trip: {
        id: number;
        name: string;
        destination: string;
        startDate: string;
        endDate: string;
        description?: string;
    };
    onEventPress?: (event: TimelineEvent) => void;
    disableFlatList?: boolean; // Add prop to disable internal FlatList
}

export const TripTimeline: React.FC<TripTimelineProps> = ({
    trip,
    onEventPress,
    disableFlatList = false,
}) => {
    const theme = useTheme();
    const [timeline, setTimeline] = useState<TripTimelineType | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        generateTimeline();
    }, [trip]);

    const generateTimeline = async () => {
        try {
            setIsLoading(true);
            
            // Get calendar events for this trip
            const calendarEvents = await calendarService.getTripEvents(trip.id);
            
            // Generate timeline events
            const events: TimelineEvent[] = [];
            const startDate = new Date(trip.startDate);
            const endDate = new Date(trip.endDate);

            // Add trip start event
            events.push({
                id: `trip_start_${trip.id}`,
                type: 'trip_start',
                title: `🚀 Trip Start - ${trip.name}`,
                date: startDate,
                description: `Starting your journey to ${trip.destination}`,
                location: trip.destination,
                tripId: trip.id,
                tripName: trip.name,
                priority: 'high',
            });

            // Add booking reminder (7 days before)
            const bookingReminderDate = new Date(startDate.getTime() - 7 * 24 * 60 * 60 * 1000);
            if (bookingReminderDate > new Date()) {
                events.push({
                    id: `booking_reminder_${trip.id}`,
                    type: 'booking',
                    title: '📋 Booking Reminder',
                    date: bookingReminderDate,
                    description: 'Time to book accommodations and activities',
                    tripId: trip.id,
                    tripName: trip.name,
                    priority: 'high',
                });
            }

            // Add packing reminder (2 days before)
            const packingReminderDate = new Date(startDate.getTime() - 2 * 24 * 60 * 60 * 1000);
            if (packingReminderDate > new Date()) {
                events.push({
                    id: `packing_reminder_${trip.id}`,
                    type: 'reminder',
                    title: '🎒 Packing Reminder',
                    date: packingReminderDate,
                    description: 'Don\'t forget to pack for your trip',
                    tripId: trip.id,
                    tripName: trip.name,
                    priority: 'medium',
                });
            }

            // Add check-in reminder (1 day before)
            const checkInReminderDate = new Date(startDate.getTime() - 24 * 60 * 60 * 1000);
            if (checkInReminderDate > new Date()) {
                events.push({
                    id: `checkin_reminder_${trip.id}`,
                    type: 'reminder',
                    title: '✈️ Check-in Reminder',
                    date: checkInReminderDate,
                    description: 'Time to check in for your flights',
                    tripId: trip.id,
                    tripName: trip.name,
                    priority: 'high',
                });
            }

            // Add trip end event
            events.push({
                id: `trip_end_${trip.id}`,
                type: 'trip_end',
                title: `🏠 Trip End - ${trip.name}`,
                date: endDate,
                description: `Ending your journey from ${trip.destination}`,
                location: trip.destination,
                tripId: trip.id,
                tripName: trip.name,
                priority: 'high',
            });

            // Add calendar events
            calendarEvents.forEach(event => {
                events.push({
                    id: event.id,
                    type: 'activity',
                    title: event.title || 'Calendar Event',
                    date: new Date(event.startDate),
                    description: event.notes,
                    location: event.location,
                    tripId: trip.id,
                    tripName: trip.name,
                    priority: 'medium',
                });
            });

            // Sort events by date
            events.sort((a, b) => a.date.getTime() - b.date.getTime());

            setTimeline({
                tripId: trip.id,
                tripName: trip.name,
                events,
                startDate,
                endDate,
            });
        } catch (error) {
            console.error('Error generating timeline:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getEventIcon = (type: string) => {
        switch (type) {
            case 'trip_start':
                return 'airplane';
            case 'trip_end':
                return 'home';
            case 'booking':
                return 'calendar';
            case 'reminder':
                return 'alarm';
            case 'activity':
                return 'star';
            default:
                return 'ellipse';
        }
    };

    const getEventColor = (type: string, priority?: string) => {
        if (priority === 'high') return '#FF6B6B';
        if (priority === 'medium') return '#4ECDC4';
        if (priority === 'low') return '#96CEB4';
        
        switch (type) {
            case 'trip_start':
                return '#4CAF50';
            case 'trip_end':
                return '#FF9800';
            case 'booking':
                return '#2196F3';
            case 'reminder':
                return '#9C27B0';
            case 'activity':
                return '#E91E63';
            default:
                return '#607D8B';
        }
    };

    const formatEventDate = (date: Date) => {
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

    const renderTimelineEvent = ({ item, index }: { item: TimelineEvent; index: number }) => (
        <TouchableOpacity
            style={[styles.eventItem, { backgroundColor: theme.surface }]}
            onPress={() => onEventPress?.(item)}
        >
            <View style={styles.eventContent}>
                <View style={styles.eventHeader}>
                    <View style={[
                        styles.eventIcon,
                        { backgroundColor: getEventColor(item.type, item.priority) }
                    ]}>
                        <Ionicons 
                            name={getEventIcon(item.type) as any} 
                            size={20} 
                            color="white" 
                        />
                    </View>
                    <View style={styles.eventInfo}>
                        <Text style={[styles.eventTitle, { color: theme.text }]} numberOfLines={2}>
                            {item.title}
                        </Text>
                        <Text style={[styles.eventDate, { color: theme.textSecondary }]}>
                            {formatEventDate(item.date)}
                        </Text>
                        {item.location && (
                            <Text style={[styles.eventLocation, { color: theme.textSecondary }]} numberOfLines={1}>
                                📍 {item.location}
                            </Text>
                        )}
                    </View>
                    <View style={styles.eventStatus}>
                        {item.isCompleted ? (
                            <Ionicons name="checkmark-circle" size={24} color={theme.success} />
                        ) : (
                            <View style={[styles.statusDot, { backgroundColor: getEventColor(item.type, item.priority) }]} />
                        )}
                    </View>
                </View>
                
                {item.description && (
                    <Text style={[styles.eventDescription, { color: theme.textSecondary }]} numberOfLines={2}>
                        {item.description}
                    </Text>
                )}
            </View>
        </TouchableOpacity>
    );

    if (isLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.tint} />
                <Text style={[styles.loadingText, { color: theme.text }]}>
                    Generating timeline...
                </Text>
            </View>
        );
    }

    if (!timeline || timeline.events.length === 0) {
        return (
            <View style={[styles.emptyContainer, { backgroundColor: theme.background }]}>
                <Ionicons name="calendar-outline" size={64} color={theme.textSecondary} />
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                    No timeline events
                </Text>
                <Text style={[styles.emptyMessage, { color: theme.textSecondary }]}>
                    Timeline events will appear here once your trip is synced to calendar
                </Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: theme.text }]}>
                    Trip Timeline
                </Text>
                <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
                    {timeline.events.length} events
                </Text>
            </View>

            {disableFlatList ? (
                <View style={styles.eventsList}>
                    {timeline.events.map((event) => (
                        <View key={event.id}>
                            {renderTimelineEvent({ item: event, index: timeline.events.indexOf(event) })}
                        </View>
                    ))}
                </View>
            ) : (
                <FlatList
                    data={timeline.events}
                    renderItem={renderTimelineEvent}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.eventsList}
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
        padding: 40,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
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
    header: {
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.1)',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 14,
    },
    eventsList: {
        padding: 20,
    },
    eventItem: {
        marginBottom: 12,
        borderRadius: 12,
        padding: 16,
    },
    eventContent: {
        flex: 1,
    },
    eventHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    eventIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    eventInfo: {
        flex: 1,
        marginRight: 12,
    },
    eventTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    eventDate: {
        fontSize: 14,
        marginBottom: 2,
    },
    eventLocation: {
        fontSize: 12,
    },
    eventStatus: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    eventDescription: {
        fontSize: 14,
        lineHeight: 20,
        marginTop: 8,
    },
});
