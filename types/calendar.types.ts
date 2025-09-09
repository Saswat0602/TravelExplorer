// Calendar-related types for the Travel Explorer app

export interface CalendarEvent {
  id?: string;
  title: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  notes?: string;
  url?: string;
  alarms?: any[];
}

export interface TripCalendarEvent extends CalendarEvent {
  tripId: number;
  tripName: string;
  eventType: 'trip_start' | 'trip_end' | 'booking_reminder' | 'activity' | 'custom';
}

export interface CalendarSyncResult {
  success: boolean;
  startEventId?: string;
  endEventId?: string;
  reminderEventId?: string;
  error?: string;
}

export interface CalendarPermissions {
  calendar: boolean;
  notifications: boolean;
}

export interface CalendarInfo {
  isInitialized: boolean;
  calendarId: string | null;
  hasPermissions: boolean;
}

// Calendar state for Redux
export interface CalendarState {
  isInitialized: boolean;
  hasPermissions: boolean;
  calendarId: string | null;
  syncedTrips: { [tripId: number]: CalendarSyncResult };
  isLoading: boolean;
  error: string | null;
}

// Reminder types
export interface TripReminder {
  id: string;
  tripId: number;
  title: string;
  date: Date;
  type: 'booking' | 'packing' | 'check_in' | 'custom';
  isCompleted: boolean;
  description?: string;
}

export interface ReminderSettings {
  bookingReminderDays: number;
  packingReminderDays: number;
  checkInReminderHours: number;
  enableNotifications: boolean;
  enableEmailReminders: boolean;
}

// Timeline types
export interface TimelineEvent {
  id: string;
  type: 'trip_start' | 'trip_end' | 'activity' | 'booking' | 'reminder';
  title: string;
  date: Date;
  description?: string;
  location?: string;
  tripId?: number;
  tripName?: string;
  isCompleted?: boolean;
  priority?: 'high' | 'medium' | 'low';
}

export interface TripTimeline {
  tripId: number;
  tripName: string;
  events: TimelineEvent[];
  startDate: Date;
  endDate: Date;
}

// Export/Import types
export interface CalendarExportOptions {
  format: 'ics' | 'csv' | 'json';
  includeReminders: boolean;
  includeActivities: boolean;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface CalendarImportResult {
  success: boolean;
  importedEvents: number;
  errors: string[];
}
