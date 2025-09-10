import * as Calendar from 'expo-calendar';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export interface CalendarEvent {
  id?: string;
  title: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  notes?: string;
  url?: string;
  alarms?: Calendar.Alarm[];
}

export interface TripCalendarEvent extends CalendarEvent {
  tripId: number;
  tripName: string;
  eventType: 'trip_start' | 'trip_end' | 'booking_reminder' | 'activity' | 'custom';
}

class CalendarService {
  private calendarId: string | null = null;
  private isInitialized = false;

  async initialize(): Promise<boolean> {
    try {
      // Request calendar permissions
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      if (status !== 'granted') {
        console.log('Calendar permission denied - calendar features will be limited');
        return false;
      }

      // Request notification permissions (optional)
      try {
        const notificationStatus = await Notifications.requestPermissionsAsync();
        if (notificationStatus.status !== 'granted') {
          console.log('Notification permission denied - reminders will be limited');
        }
      } catch (notificationError) {
        console.log('Notification service not available:', notificationError.message);
      }

      // Get or create Travel Explorer calendar
      this.calendarId = await this.getOrCreateTravelCalendar();
      this.isInitialized = true;
      
      console.log('✅ Calendar service initialized successfully');
      return true;
    } catch (error) {
      console.error('❌ Error initializing calendar service:', error);
      // Don't throw - make it non-critical
      this.isInitialized = false;
      this.calendarId = null;
      return false;
    }
  }

  private async getOrCreateTravelCalendar(): Promise<string> {
    try {
      // First, try to find existing Travel Explorer calendar
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      const existingCalendar = calendars.find(cal => 
        cal.title === 'Travel Explorer' || 
        cal.title === 'Travel Trips' ||
        cal.title?.toLowerCase().includes('travel')
      );

      if (existingCalendar) {
        console.log('✅ Found existing Travel Explorer calendar:', existingCalendar.title);
        return existingCalendar.id;
      }

      // Create new calendar if not found
      let defaultCalendar;
      
      try {
        if (Platform.OS === 'ios') {
          // iOS: Use getDefaultCalendarAsync
          defaultCalendar = await Calendar.getDefaultCalendarAsync();
        } else {
          // Android: Use the first available calendar or create without source
          const availableCalendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
          if (availableCalendars.length > 0) {
            defaultCalendar = availableCalendars[0];
          }
        }

        if (defaultCalendar) {
          const newCalendar = await Calendar.createCalendarAsync({
            title: 'Travel Explorer',
            color: '#2E86AB',
            entityType: Calendar.EntityTypes.EVENT,
            sourceId: defaultCalendar.source.id,
            source: defaultCalendar.source,
            name: 'Travel Explorer Trips',
            ownerAccount: 'personal',
            accessLevel: Calendar.CalendarAccessLevel.OWNER,
          });
          console.log('✅ Created new Travel Explorer calendar:', newCalendar);
          return newCalendar;
        } else {
          // Fallback: create calendar without specific source
          const newCalendar = await Calendar.createCalendarAsync({
            title: 'Travel Explorer',
            color: '#2E86AB',
            entityType: Calendar.EntityTypes.EVENT,
            name: 'Travel Explorer Trips',
            accessLevel: Calendar.CalendarAccessLevel.OWNER,
          });
          console.log('✅ Created new Travel Explorer calendar (no source):', newCalendar);
          return newCalendar;
        }
      } catch (createError) {
        console.error('❌ Error creating new calendar:', createError);
        // Try to use default calendar as fallback
        const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
        if (calendars.length > 0) {
          console.log('✅ Using existing calendar as fallback:', calendars[0].title);
          return calendars[0].id;
        }
        throw createError;
      }
    } catch (error) {
      console.error('❌ Error in getOrCreateTravelCalendar:', error);
      // Final fallback: try to use the first available calendar
      try {
        const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
        if (calendars.length > 0) {
          console.log('✅ Using first available calendar as final fallback:', calendars[0].title);
          return calendars[0].id;
        }
      } catch (fallbackError) {
        console.error('❌ Final fallback calendar selection failed:', fallbackError);
      }
      throw error;
    }
  }

  async createTripEvent(tripEvent: TripCalendarEvent): Promise<string | null> {
    if (!this.isInitialized || !this.calendarId) {
      console.log('❌ Calendar service not initialized or no calendar ID');
      return null;
    }

    try {
      console.log('📅 Creating trip event:', {
        title: tripEvent.title,
        startDate: tripEvent.startDate,
        endDate: tripEvent.endDate,
        location: tripEvent.location,
        calendarId: this.calendarId
      });

      const eventId = await Calendar.createEventAsync(this.calendarId, {
        title: tripEvent.title,
        startDate: tripEvent.startDate,
        endDate: tripEvent.endDate,
        location: tripEvent.location,
        notes: tripEvent.notes,
        url: tripEvent.url,
        alarms: tripEvent.alarms || this.getDefaultAlarms(),
      });

      console.log('✅ Trip event created successfully:', eventId);
      
      // Verify the event was created by trying to fetch it
      try {
        const createdEvent = await Calendar.getEventAsync(eventId);
        console.log('✅ Event verification successful:', createdEvent.title);
      } catch (verifyError) {
        console.warn('⚠️ Could not verify event creation:', verifyError);
      }
      
      return eventId;
    } catch (error) {
      console.error('❌ Error creating trip event:', error);
      console.error('Event details:', {
        title: tripEvent.title,
        startDate: tripEvent.startDate,
        endDate: tripEvent.endDate,
        calendarId: this.calendarId
      });
      return null;
    }
  }

  async createTripEvents(trip: {
    id: number;
    name: string;
    destination: string;
    startDate: string;
    endDate: string;
    description?: string;
  }): Promise<{ startEventId: string | null; endEventId: string | null }> {
    const startDate = new Date(trip.startDate);
    const endDate = new Date(trip.endDate);

    // Create trip start event
    const startEventId = await this.createTripEvent({
      tripId: trip.id,
      tripName: trip.name,
      title: `🚀 ${trip.name} - Trip Start`,
      startDate: startDate,
      endDate: new Date(startDate.getTime() + 2 * 60 * 60 * 1000), // 2 hours
      location: trip.destination,
      notes: `Starting your trip to ${trip.destination}!\n\n${trip.description || ''}`,
      eventType: 'trip_start',
      alarms: this.getTripStartAlarms(),
    });

    // Create trip end event
    const endEventId = await this.createTripEvent({
      tripId: trip.id,
      tripName: trip.name,
      title: `🏠 ${trip.name} - Trip End`,
      startDate: new Date(endDate.getTime() - 2 * 60 * 60 * 1000), // 2 hours before end
      endDate: endDate,
      location: trip.destination,
      notes: `Your trip to ${trip.destination} is ending today. Safe travels home!`,
      eventType: 'trip_end',
      alarms: this.getTripEndAlarms(),
    });

    return { startEventId, endEventId };
  }

  async createBookingReminder(trip: {
    id: number;
    name: string;
    destination: string;
    startDate: string;
  }, reminderDays: number = 7): Promise<string | null> {
    const tripStartDate = new Date(trip.startDate);
    const reminderDate = new Date(tripStartDate.getTime() - reminderDays * 24 * 60 * 60 * 1000);

    return await this.createTripEvent({
      tripId: trip.id,
      tripName: trip.name,
      title: `📋 ${trip.name} - Booking Reminder`,
      startDate: reminderDate,
      endDate: new Date(reminderDate.getTime() + 60 * 60 * 1000), // 1 hour
      location: trip.destination,
      notes: `Don't forget to book your accommodations and activities for your trip to ${trip.destination}!`,
      eventType: 'booking_reminder',
      alarms: this.getBookingReminderAlarms(),
    });
  }

  async createActivityEvent(trip: {
    id: number;
    name: string;
    destination: string;
  }, activity: {
    name: string;
    date: string;
    time?: string;
    location?: string;
    description?: string;
  }): Promise<string | null> {
    const activityDate = new Date(activity.date);
    if (activity.time) {
      const [hours, minutes] = activity.time.split(':');
      activityDate.setHours(parseInt(hours), parseInt(minutes));
    }

    return await this.createTripEvent({
      tripId: trip.id,
      tripName: trip.name,
      title: `🎯 ${activity.name}`,
      startDate: activityDate,
      endDate: new Date(activityDate.getTime() + 2 * 60 * 60 * 1000), // 2 hours
      location: activity.location || trip.destination,
      notes: `Activity during your trip to ${trip.destination}:\n\n${activity.description || ''}`,
      eventType: 'activity',
      alarms: this.getActivityAlarms(),
    });
  }

  async updateTripEvent(eventId: string, updates: Partial<CalendarEvent>): Promise<boolean> {
    if (!this.isInitialized) {
      console.log('Calendar service not initialized');
      return false;
    }

    try {
      await Calendar.updateEventAsync(eventId, updates);
      console.log('✅ Trip event updated:', eventId);
      return true;
    } catch (error) {
      console.error('❌ Error updating trip event:', error);
      return false;
    }
  }

  async deleteTripEvent(eventId: string): Promise<boolean> {
    if (!this.isInitialized) {
      console.log('Calendar service not initialized');
      return false;
    }

    try {
      await Calendar.deleteEventAsync(eventId);
      console.log('✅ Trip event deleted:', eventId);
      return true;
    } catch (error) {
      console.error('❌ Error deleting trip event:', error);
      return false;
    }
  }

  async getTripEvents(tripId: number): Promise<Calendar.Event[]> {
    if (!this.isInitialized || !this.calendarId) {
      return [];
    }

    try {
      const events = await Calendar.getEventsAsync([this.calendarId], new Date(0), new Date());
      return events.filter(event => 
        event.notes?.includes(`tripId:${tripId}`) || 
        event.title?.includes(`Trip ID: ${tripId}`)
      );
    } catch (error) {
      console.error('❌ Error getting trip events:', error);
      return [];
    }
  }

  async syncTripToCalendar(trip: {
    id: number;
    name: string;
    destination: string;
    startDate: string;
    endDate: string;
    description?: string;
  }): Promise<{
    success: boolean;
    startEventId?: string;
    endEventId?: string;
    reminderEventId?: string;
    error?: string;
  }> {
    try {
      console.log('🔄 Starting trip sync to calendar:', trip.name);
      
      if (!this.isInitialized || !this.calendarId) {
        const error = 'Calendar service not initialized';
        console.error('❌', error);
        return { success: false, error };
      }

      const { startEventId, endEventId } = await this.createTripEvents(trip);
      const reminderEventId = await this.createBookingReminder(trip);

      const success = !!(startEventId || endEventId || reminderEventId);
      
      console.log('📊 Sync results:', {
        startEventId,
        endEventId,
        reminderEventId,
        success
      });

      return {
        success,
        startEventId: startEventId || undefined,
        endEventId: endEventId || undefined,
        reminderEventId: reminderEventId || undefined,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Error syncing trip to calendar:', error);
      return { success: false, error: errorMessage };
    }
  }

  private getDefaultAlarms(): Calendar.Alarm[] {
    return [
      {
        relativeOffset: -60, // 1 hour before
        method: Calendar.AlarmMethod.ALERT,
      },
    ];
  }

  private getTripStartAlarms(): Calendar.Alarm[] {
    return [
      {
        relativeOffset: -24 * 60, // 1 day before
        method: Calendar.AlarmMethod.ALERT,
      },
      {
        relativeOffset: -2 * 60, // 2 hours before
        method: Calendar.AlarmMethod.ALERT,
      },
    ];
  }

  private getTripEndAlarms(): Calendar.Alarm[] {
    return [
      {
        relativeOffset: -2 * 60, // 2 hours before
        method: Calendar.AlarmMethod.ALERT,
      },
    ];
  }

  private getBookingReminderAlarms(): Calendar.Alarm[] {
    return [
      {
        relativeOffset: 0, // At the time
        method: Calendar.AlarmMethod.ALERT,
      },
    ];
  }

  private getActivityAlarms(): Calendar.Alarm[] {
    return [
      {
        relativeOffset: -30, // 30 minutes before
        method: Calendar.AlarmMethod.ALERT,
      },
    ];
  }

  async checkCalendarPermissions(): Promise<boolean> {
    try {
      const { status } = await Calendar.getCalendarPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('❌ Error checking calendar permissions:', error);
      return false;
    }
  }

  async requestCalendarPermissions(): Promise<boolean> {
    try {
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('❌ Error requesting calendar permissions:', error);
      return false;
    }
  }

  async getCalendarInfo(): Promise<{
    isInitialized: boolean;
    calendarId: string | null;
    hasPermissions: boolean;
    availableCalendars?: any[];
  }> {
    const hasPermissions = await this.checkCalendarPermissions();
    let availableCalendars = [];
    
    if (hasPermissions) {
      try {
        availableCalendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
        console.log('📅 Available calendars:', availableCalendars.map(cal => ({ id: cal.id, title: cal.title })));
      } catch (error) {
        console.error('❌ Error getting available calendars:', error);
      }
    }
    
    return {
      isInitialized: this.isInitialized,
      calendarId: this.calendarId,
      hasPermissions,
      availableCalendars,
    };
  }
}

export const calendarService = new CalendarService();
