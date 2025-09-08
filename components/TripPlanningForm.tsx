import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { TripPlanningRequest, tripPlanningService } from '../services/tripPlanningService';
import { PlacesMap } from './PlacesMap';

interface TripPlanningFormProps {
  destination: string;
  onTripGenerated: (tripPlan: any) => void;
  onClose: () => void;
}

const INTEREST_OPTIONS = [
  'Culture & History',
  'Adventure & Sports',
  'Food & Dining',
  'Nature & Wildlife',
  'Beaches & Water',
  'Shopping',
  'Nightlife',
  'Photography',
  'Religious Sites',
  'Art & Museums',
];

export const TripPlanningForm: React.FC<TripPlanningFormProps> = ({
  destination,
  onTripGenerated,
  onClose,
}) => {
  const theme = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showMapView, setShowMapView] = useState(false);
  
  // Form state
  const [startLocation, setStartLocation] = useState('');
  const [duration, setDuration] = useState('2');
  const [people, setPeople] = useState('2');
  const [startDate, setStartDate] = useState(new Date());
  const [budget, setBudget] = useState('');
  const [preferences, setPreferences] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const handleInterestToggle = (interest: string) => {
    setSelectedInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setStartDate(selectedDate);
    }
  };

  const validateForm = (): boolean => {
    if (!startLocation.trim()) {
      Alert.alert('Error', 'Please enter your starting location');
      return false;
    }
    if (!duration || parseInt(duration) < 1 || parseInt(duration) > 30) {
      Alert.alert('Error', 'Please enter a valid duration (1-30 days)');
      return false;
    }
    if (!people || parseInt(people) < 1 || parseInt(people) > 20) {
      Alert.alert('Error', 'Please enter a valid number of people (1-20)');
      return false;
    }
    if (budget && (parseInt(budget) < 1000 || parseInt(budget) > 1000000)) {
      Alert.alert('Error', 'Please enter a valid budget (₹1,000 - ₹10,00,000)');
      return false;
    }
    return true;
  };

  const handleGenerateTrip = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const request: TripPlanningRequest = {
        destination,
        startLocation: startLocation.trim(),
        duration: parseInt(duration),
        people: parseInt(people),
        startDate: startDate.toISOString().split('T')[0],
        budget: budget ? parseInt(budget) : undefined,
        preferences: preferences.trim() || undefined,
        interests: selectedInterests.length > 0 ? selectedInterests : undefined,
      };

      const tripPlan = await tripPlanningService.generateTripPlan(request);
      onTripGenerated(tripPlan);
    } catch (error) {
      console.error('Error generating trip plan:', error);
      Alert.alert(
        'Error',
        'Failed to generate trip plan. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    container: {
      backgroundColor: theme.background,
      margin: 20,
      borderRadius: 20,
      maxHeight: '90%',
      width: '90%',
      maxWidth: 500,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    title: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.text,
    },
    closeButton: {
      padding: 8,
    },
    content: {
      padding: 20,
    },
    section: {
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 10,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 15,
      fontSize: 16,
      color: theme.text,
      backgroundColor: theme.card,
    },
    inputRow: {
      flexDirection: 'row',
      gap: 10,
    },
    inputHalf: {
      flex: 1,
    },
    dateButton: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 15,
      backgroundColor: theme.card,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    dateText: {
      fontSize: 16,
      color: theme.text,
    },
    interestsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    interestChip: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.border,
    },
    interestChipSelected: {
      backgroundColor: theme.tint,
      borderColor: theme.tint,
    },
    interestText: {
      fontSize: 14,
      color: theme.text,
    },
    interestTextSelected: {
      color: '#FFFFFF',
      fontWeight: '600',
    },
    textArea: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 15,
      fontSize: 16,
      color: theme.text,
      backgroundColor: theme.card,
      height: 80,
      textAlignVertical: 'top',
    },
    button: {
      backgroundColor: theme.tint,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginTop: 10,
    },
    buttonDisabled: {
      backgroundColor: theme.textSecondary,
    },
    buttonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    mapToggleButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      borderWidth: 1,
      marginBottom: 16,
    },
    mapToggleText: {
      fontSize: 14,
      fontWeight: '600',
      marginLeft: 8,
    },
    mapSection: {
      marginBottom: 20,
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    loadingText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      marginLeft: 10,
    },
  });

  return (
    <Modal visible={true} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Plan Your Trip to {destination}</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Starting Location */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Starting Location *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your starting city"
                placeholderTextColor={theme.textSecondary}
                value={startLocation}
                onChangeText={setStartLocation}
                autoCapitalize="words"
              />
            </View>

            {/* Duration and People */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Trip Details *</Text>
              <View style={styles.inputRow}>
                <View style={styles.inputHalf}>
                  <TextInput
                    style={styles.input}
                    placeholder="Days"
                    placeholderTextColor={theme.textSecondary}
                    value={duration}
                    onChangeText={setDuration}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.inputHalf}>
                  <TextInput
                    style={styles.input}
                    placeholder="People"
                    placeholderTextColor={theme.textSecondary}
                    value={people}
                    onChangeText={setPeople}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>

            {/* Start Date */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Start Date *</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.dateText}>
                  {startDate.toLocaleDateString()}
                </Text>
                <Ionicons name="calendar-outline" size={20} color={theme.text} />
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={startDate}
                  mode="date"
                  display="default"
                  onChange={handleDateChange}
                  minimumDate={new Date()}
                />
              )}
            </View>

            {/* Budget */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Budget (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter budget in ₹"
                placeholderTextColor={theme.textSecondary}
                value={budget}
                onChangeText={setBudget}
                keyboardType="numeric"
              />
            </View>

            {/* Interests */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Interests (Optional)</Text>
              <View style={styles.interestsContainer}>
                {INTEREST_OPTIONS.map((interest) => (
                  <TouchableOpacity
                    key={interest}
                    style={[
                      styles.interestChip,
                      selectedInterests.includes(interest) && styles.interestChipSelected,
                    ]}
                    onPress={() => handleInterestToggle(interest)}
                  >
                    <Text
                      style={[
                        styles.interestText,
                        selectedInterests.includes(interest) && styles.interestTextSelected,
                      ]}
                    >
                      {interest}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Additional Preferences */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Additional Preferences (Optional)</Text>
              <TextInput
                style={styles.textArea}
                placeholder="e.g., bike trip, luxury accommodation, vegetarian food, etc."
                placeholderTextColor={theme.textSecondary}
                value={preferences}
                onChangeText={setPreferences}
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Map View Toggle */}
            <TouchableOpacity
              style={[styles.mapToggleButton, { backgroundColor: theme.background, borderColor: theme.tint }]}
              onPress={() => setShowMapView(!showMapView)}
            >
              <Ionicons 
                name={showMapView ? "map" : "map-outline"} 
                size={20} 
                color={theme.tint} 
              />
              <Text style={[styles.mapToggleText, { color: theme.tint }]}>
                {showMapView ? 'Hide Map' : 'Show Destination Map'}
              </Text>
            </TouchableOpacity>

            {/* Map View */}
            {showMapView && (
              <View style={styles.mapSection}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  Destination Map
                </Text>
                <PlacesMap
                  places={[]} // Empty for now, could be populated with destination places
                  initialRegion={{
                    latitude: 28.6139, // Default to Delhi, could be dynamic based on destination
                    longitude: 77.2090,
                    latitudeDelta: 0.1,
                    longitudeDelta: 0.1,
                  }}
                  height={200}
                  showControls={true}
                />
              </View>
            )}

            {/* Generate Button */}
            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleGenerateTrip}
              disabled={isLoading}
            >
              {isLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={styles.loadingText}>Generating Trip Plan...</Text>
                </View>
              ) : (
                <Text style={styles.buttonText}>Generate Trip Plan</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
