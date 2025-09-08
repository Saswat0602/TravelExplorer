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
      padding: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    destinationCard: {
      backgroundColor: theme.card,
      borderRadius: 20,
      padding: 30,
      alignItems: 'center',
      marginBottom: 30,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 6,
    },
    destinationIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.tint + '20',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
    },
    destinationTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    destinationSubtitle: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
      marginBottom: 20,
    },
    featuresList: {
      width: '100%',
      marginBottom: 30,
    },
    featureItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    featureIcon: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.tint + '20',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    featureText: {
      fontSize: 14,
      color: theme.text,
      flex: 1,
    },
    startButton: {
      backgroundColor: theme.tint,
      paddingHorizontal: 40,
      paddingVertical: 16,
      borderRadius: 25,
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 4,
    },
    startButtonText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '600',
      marginLeft: 8,
    },
    loadingButton: {
      backgroundColor: theme.textSecondary,
    },
    loadingText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '600',
      marginLeft: 8,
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
              <Ionicons name="location" size={40} color={theme.tint} />
            </View>
            <Text style={styles.destinationTitle}>
              Plan Your Trip to {destination}
            </Text>
            <Text style={styles.destinationSubtitle}>
              Create a personalized itinerary with AI-powered recommendations
            </Text>
            
            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name="calendar" size={14} color={theme.tint} />
                </View>
                <Text style={styles.featureText}>Customizable duration and dates</Text>
              </View>
              
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name="people" size={14} color={theme.tint} />
                </View>
                <Text style={styles.featureText}>Group size optimization</Text>
              </View>
              
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name="wallet" size={14} color={theme.tint} />
                </View>
                <Text style={styles.featureText}>Budget planning and cost breakdown</Text>
              </View>
              
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name="restaurant" size={14} color={theme.tint} />
                </View>
                <Text style={styles.featureText}>Restaurant and activity recommendations</Text>
              </View>
              
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name="bed" size={14} color={theme.tint} />
                </View>
                <Text style={styles.featureText}>Accommodation suggestions</Text>
              </View>
              
              <View style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name="car" size={14} color={theme.tint} />
                </View>
                <Text style={styles.featureText}>Transportation options</Text>
              </View>
            </View>
            
            <TouchableOpacity
              style={[styles.startButton, isCreatingTrip && styles.loadingButton]}
              onPress={handleStartPlanning}
              disabled={isCreatingTrip}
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