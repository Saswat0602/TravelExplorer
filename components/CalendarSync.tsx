import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { calendarService } from '../services/calendarService';
import { CalendarInfo, CalendarSyncResult } from '../types/calendar.types';

interface CalendarSyncProps {
    trip: {
        id: number;
        name: string;
        destination: string;
        startDate: string;
        endDate: string;
        description?: string;
    };
    onSyncComplete?: (result: CalendarSyncResult) => void;
}

export const CalendarSync: React.FC<CalendarSyncProps> = ({
    trip,
    onSyncComplete,
}) => {
    const theme = useTheme();
    const [calendarInfo, setCalendarInfo] = useState<CalendarInfo | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isInitializing, setIsInitializing] = useState(false);
    const [syncResult, setSyncResult] = useState<CalendarSyncResult | null>(null);

    useEffect(() => {
        checkCalendarStatus();
    }, []);

    const checkCalendarStatus = async () => {
        try {
            const info = await calendarService.getCalendarInfo();
            console.log('📅 Calendar info:', info);
            setCalendarInfo(info);
        } catch (error) {
            console.error('Error checking calendar status:', error);
        }
    };

    const initializeCalendar = async () => {
        try {
            setIsInitializing(true);
            const success = await calendarService.initialize();
            if (success) {
                await checkCalendarStatus();
                Alert.alert(
                    'Calendar Ready',
                    'Your device calendar is now connected to Travel Explorer!'
                );
            } else {
                Alert.alert(
                    'Permission Required',
                    'Please grant calendar permissions to sync your trips.'
                );
            }
        } catch (error) {
            console.error('Error initializing calendar:', error);
            Alert.alert('Error', 'Failed to initialize calendar service');
        } finally {
            setIsInitializing(false);
        }
    };

    const syncToCalendar = async () => {
        if (!calendarInfo?.isInitialized) {
            Alert.alert(
                'Calendar Not Ready',
                'Please initialize the calendar service first.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Initialize', onPress: initializeCalendar },
                ]
            );
            return;
        }

        try {
            setIsLoading(true);
            console.log('🔄 Starting calendar sync for trip:', trip);
            const result = await calendarService.syncTripToCalendar(trip);
            console.log('📊 Sync result:', result);
            setSyncResult(result);
            
            if (result.success) {
                Alert.alert(
                    'Trip Synced!',
                    `"${trip.name}" has been added to your device calendar with start, end, and booking reminder events.`
                );
            } else {
                const errorMsg = result.error || 'Unknown error occurred';
                Alert.alert('Sync Failed', `Failed to sync trip to calendar: ${errorMsg}`);
            }
            
            onSyncComplete?.(result);
        } catch (error) {
            console.error('Error syncing to calendar:', error);
            Alert.alert('Error', 'Failed to sync trip to calendar');
        } finally {
            setIsLoading(false);
        }
    };

    const requestPermissions = async () => {
        try {
            const granted = await calendarService.requestCalendarPermissions();
            if (granted) {
                await initializeCalendar();
            } else {
                Alert.alert(
                    'Permission Denied',
                    'Calendar access is required to sync your trips. Please enable it in your device settings.'
                );
            }
        } catch (error) {
            console.error('Error requesting permissions:', error);
            Alert.alert('Error', 'Failed to request calendar permissions');
        }
    };

    const getSyncStatus = () => {
        if (!calendarInfo) return 'checking';
        if (!calendarInfo.hasPermissions) return 'no_permissions';
        if (!calendarInfo.isInitialized) return 'not_initialized';
        if (syncResult?.success) return 'synced';
        return 'ready';
    };

    const getStatusIcon = () => {
        const status = getSyncStatus();
        switch (status) {
            case 'checking':
                return 'hourglass-outline';
            case 'no_permissions':
                return 'lock-closed-outline';
            case 'not_initialized':
                return 'calendar-outline';
            case 'synced':
                return 'checkmark-circle';
            case 'ready':
                return 'calendar';
            default:
                return 'calendar-outline';
        }
    };

    const getStatusColor = () => {
        const status = getSyncStatus();
        switch (status) {
            case 'checking':
                return theme.textSecondary;
            case 'no_permissions':
                return theme.error;
            case 'not_initialized':
                return theme.warning;
            case 'synced':
                return theme.success;
            case 'ready':
                return theme.tint;
            default:
                return theme.textSecondary;
        }
    };

    const getStatusText = () => {
        const status = getSyncStatus();
        switch (status) {
            case 'checking':
                return 'Checking calendar status...';
            case 'no_permissions':
                return 'Calendar permission required';
            case 'not_initialized':
                return 'Initialize calendar service';
            case 'synced':
                return 'Trip synced to calendar';
            case 'ready':
                return 'Sync to calendar';
            default:
                return 'Calendar sync unavailable';
        }
    };

    const getButtonText = () => {
        const status = getSyncStatus();
        switch (status) {
            case 'no_permissions':
                return 'Grant Permission';
            case 'not_initialized':
                return 'Initialize';
            case 'synced':
                return 'Synced ✓';
            case 'ready':
                return 'Sync to Calendar';
            default:
                return 'Setup Calendar';
        }
    };

    const handleButtonPress = () => {
        const status = getSyncStatus();
        switch (status) {
            case 'no_permissions':
                requestPermissions();
                break;
            case 'not_initialized':
                initializeCalendar();
                break;
            case 'ready':
                syncToCalendar();
                break;
            case 'synced':
                // Already synced, maybe show options
                Alert.alert(
                    'Already Synced',
                    'This trip is already synced to your calendar. Would you like to sync again?',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Sync Again', onPress: syncToCalendar },
                    ]
                );
                break;
        }
    };

    const isButtonDisabled = () => {
        const status = getSyncStatus();
        return status === 'checking' || isLoading || isInitializing;
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.surface }]}>
            <View style={styles.header}>
                <View style={styles.statusContainer}>
                    <Ionicons 
                        name={getStatusIcon() as any} 
                        size={24} 
                        color={getStatusColor()} 
                    />
                    <View style={styles.statusText}>
                        <Text style={[styles.statusTitle, { color: theme.text }]}>
                            Calendar Sync
                        </Text>
                        <Text style={[styles.statusSubtitle, { color: theme.textSecondary }]}>
                            {getStatusText()}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.details}>
                <Text style={[styles.detailsTitle, { color: theme.text }]}>
                    What gets synced:
                </Text>
                <View style={styles.detailsList}>
                    <View style={styles.detailItem}>
                        <Ionicons name="airplane" size={16} color={theme.tint} />
                        <Text style={[styles.detailText, { color: theme.textSecondary }]}>
                            Trip start event with reminders
                        </Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="home" size={16} color={theme.tint} />
                        <Text style={[styles.detailText, { color: theme.textSecondary }]}>
                            Trip end event
                        </Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="alarm" size={16} color={theme.tint} />
                        <Text style={[styles.detailText, { color: theme.textSecondary }]}>
                            Booking reminder (7 days before)
                        </Text>
                    </View>
                </View>
            </View>

            <TouchableOpacity
                style={[
                    styles.syncButton,
                    { 
                        backgroundColor: isButtonDisabled() ? theme.textSecondary : theme.tint,
                        opacity: isButtonDisabled() ? 0.6 : 1,
                    }
                ]}
                onPress={handleButtonPress}
                disabled={isButtonDisabled()}
            >
                {isLoading || isInitializing ? (
                    <ActivityIndicator size="small" color="white" />
                ) : (
                    <>
                        <Ionicons name="calendar" size={20} color="white" />
                        <Text style={styles.syncButtonText}>
                            {getButtonText()}
                        </Text>
                    </>
                )}
            </TouchableOpacity>

            {syncResult?.success && (
                <View style={styles.successContainer}>
                    <Ionicons name="checkmark-circle" size={20} color={theme.success} />
                    <Text style={[styles.successText, { color: theme.success }]}>
                        Successfully synced to your device calendar
                    </Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
        borderRadius: 12,
        margin: 16,
    },
    header: {
        marginBottom: 16,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusText: {
        marginLeft: 12,
        flex: 1,
    },
    statusTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 2,
    },
    statusSubtitle: {
        fontSize: 14,
    },
    details: {
        marginBottom: 20,
    },
    detailsTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 12,
    },
    detailsList: {
        gap: 8,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    detailText: {
        fontSize: 14,
        marginLeft: 8,
        flex: 1,
    },
    syncButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        marginBottom: 12,
    },
    syncButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
    successContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
    },
    successText: {
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 8,
    },
});
