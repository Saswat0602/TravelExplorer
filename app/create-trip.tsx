import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CustomHeader } from '../components/CustomHeader';
import { TripPlanningForm } from '../components/TripPlanningForm';
import { createTrip } from '../database/Repository/tripRepository';
import { useAppSelector } from '../hooks/useAppSelector';
import { useTheme } from '../hooks/useThemeColor';
import { TripPlan } from '../services/tripPlanningService';

export default function CreateTripScreen() {
  const { destination } = useLocalSearchParams();
  const theme = useTheme();
  const { user } = useAppSelector((state: any) => state.user);
  const [showPlanningForm, setShowPlanningForm] = useState(false);
  const [isCreatingTrip, setIsCreatingTrip] = useState(false);

  const handleTripGenerated = async (tripPlan: TripPlan) => {
    if (!user?.id) {
      Alert.alert('Error', 'Please log in to create a trip');
      return;
    }

    try {
      setIsCreatingTrip(true);
      
      // Create trip name
      const tripName = `${tripPlan.destination} Trip - ${tripPlan.duration} Days`;
      
      // Create trip in database
      const tripId = await createTrip({
        userId: user.id,
        name: tripName,
        description: `A ${tripPlan.duration}-day trip to ${tripPlan.destination} for ${tripPlan.people} people`,
        destination: tripPlan.destination,
        startLocation: tripPlan.startLocation,
        startDate: tripPlan.startDate,
        endDate: tripPlan.endDate,
        duration: tripPlan.duration,
        people: tripPlan.people,
        budget: tripPlan.totalBudget,
        totalBudget: tripPlan.summary.totalCost,
        status: 'planning',
        preferences: tripPlan.preferences || null,
        interests: tripPlan.interests ? JSON.stringify(tripPlan.interests) : null,
        tripPlanData: JSON.stringify(tripPlan),
      });

      Alert.alert(
        'Trip Created!',
        'Your trip has been successfully created and saved.',
        [
          {
            text: 'View Trip',
            onPress: () => {
              router.push(`/trip/${tripId}`);
              setShowPlanningForm(false);
            }
          },
          {
            text: 'Create Another',
            onPress: () => setShowPlanningForm(false),
            style: 'cancel'
          }
        ]
      );
    } catch (error) {
      console.error('Error creating trip:', error);
      Alert.alert('Error', 'Failed to create trip. Please try again.');
    } finally {
      setIsCreatingTrip(false);
    }
  };

  const handleStartPlanning = () => {
    if (!destination) {
      Alert.alert('Error', 'No destination selected');
      return;
    }
    setShowPlanningForm(true);
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      flex: 1,
      padding: 16,
      justifyContent: 'flex-start',
      paddingTop: 10,
    },
    destinationCard: {
      backgroundColor: '#FFFFFF',
      borderRadius: 16,
      padding: 16,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 6,
      borderWidth: 1,
      borderColor: '#F0F0F0',
    },
    destinationIcon: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: '#E3F2FD',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },
    destinationTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#1A1A1A',
      marginBottom: 6,
      textAlign: 'center',
    },
    destinationSubtitle: {
      fontSize: 14,
      color: '#666666',
      textAlign: 'center',
      marginBottom: 12,
      lineHeight: 20,
    },
    featuresGrid: {
      width: '100%',
      marginBottom: 16,
    },
    featureRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    featureItem: {
      flex: 1,
      backgroundColor: '#F8F9FA',
      paddingVertical: 8,
      paddingHorizontal: 6,
      borderRadius: 8,
      marginHorizontal: 3,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#E9ECEF',
    },
    featureText: {
      fontSize: 11,
      color: '#495057',
      textAlign: 'center',
      fontWeight: '500',
    },
    startButton: {
      backgroundColor: '#007AFF',
      paddingHorizontal: 32,
      paddingVertical: 16,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#007AFF',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 6,
      minHeight: 52,
      borderWidth: 0,
    },
    startButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      marginLeft: 6,
    },
    loadingButton: {
      backgroundColor: '#6C757D',
    },
    loadingText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '600',
      marginLeft: 8,
    },
    highlightBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#E3F2FD',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: '#BBDEFB',
    },
    highlightText: {
      fontSize: 13,
      fontWeight: '600',
      marginLeft: 6,
      color: '#1976D2',
    },
  });

  return (
    <View style={styles.container}>
      <CustomHeader title="Plan Your Trip" />
      
      {showPlanningForm ? (
        <TripPlanningForm
          destination={destination as string}
          onTripGenerated={handleTripGenerated}
          onClose={() => setShowPlanningForm(false)}
        />
      ) : (
        <View style={styles.content}>
          <View style={styles.destinationCard}>
            <View style={styles.destinationIcon}>
              <Ionicons name="airplane" size={32} color="#1976D2" />
            </View>
            <Text style={styles.destinationTitle}>
              ✈️ Plan Your Trip to {destination}
            </Text>
            <Text style={styles.destinationSubtitle}>
              Create a personalized itinerary with AI-powered recommendations, maps, and real-time planning
            </Text>
            
            <View style={styles.highlightBox}>
              <Ionicons name="sparkles" size={20} color="#1976D2" />
              <Text style={styles.highlightText}>
                AI-Powered Trip Planning
              </Text>
            </View>
            
            <View style={styles.featuresGrid}>
              <View style={styles.featureRow}>
                <View style={styles.featureItem}>
                  <Text style={styles.featureText}>📅 Customizable dates</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureText}>👥 Group optimization</Text>
                </View>
              </View>
              
              <View style={styles.featureRow}>
                <View style={styles.featureItem}>
                  <Text style={styles.featureText}>💰 Budget planning</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureText}>🍽️ Restaurant guides</Text>
                </View>
              </View>
              
              <View style={styles.featureRow}>
                <View style={styles.featureItem}>
                  <Text style={styles.featureText}>🏨 Accommodation</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureText}>🚗 Transportation</Text>
                </View>
              </View>
              
              <View style={styles.featureRow}>
                <View style={styles.featureItem}>
                  <Text style={styles.featureText}>🗺️ Interactive maps</Text>
                </View>
                <View style={styles.featureItem}>
                  <Text style={styles.featureText}>📱 Calendar sync</Text>
                </View>
              </View>
            </View>
            
            <TouchableOpacity
              style={[styles.startButton, isCreatingTrip && styles.loadingButton]}
              onPress={handleStartPlanning}
              disabled={isCreatingTrip}
              activeOpacity={0.8}
            >
              <Ionicons name="rocket" size={20} color="#FFFFFF" />
              <Text style={[styles.startButtonText, isCreatingTrip && styles.loadingText]}>
                {isCreatingTrip ? 'Creating Trip...' : 'Start Planning'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}