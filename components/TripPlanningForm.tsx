import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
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
import { getCityByName } from '../database/Repository/cityRepository';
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
  const [destinationCity, setDestinationCity] = useState<any>(null);
  const [isLoadingCity, setIsLoadingCity] = useState(false);
  
  // Form state
  const [startLocation, setStartLocation] = useState('');
  const [duration, setDuration] = useState('2');
  const [people, setPeople] = useState('2');
  const [startDate, setStartDate] = useState(new Date());
  const [budget, setBudget] = useState('');
  const [preferences, setPreferences] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  // Load destination city data
  useEffect(() => {
    loadDestinationCity();
  }, [destination]);

  const loadDestinationCity = async () => {
    try {
      setIsLoadingCity(true);
      const city = await getCityByName(destination);
      setDestinationCity(city);
    } catch (error) {
      console.error('Error loading destination city:', error);
    } finally {
      setIsLoadingCity(false);
    }
  };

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
      justifyContent: 'flex-end',
    },
    container: {
      backgroundColor: theme.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: '90%',
      width: '100%',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -5 },
      shadowOpacity: 0.2,
      shadowRadius: 15,
      elevation: 8,
    },
    dragHandle: {
      width: 40,
      height: 4,
      backgroundColor: theme.textSecondary + '40',
      borderRadius: 2,
      alignSelf: 'center',
      marginTop: 8,
      marginBottom: 8,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingBottom: 16,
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
      padding: 16,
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
      borderColor: '#E0E0E0',
      borderRadius: 12,
      padding: 15,
      fontSize: 16,
      color: '#333333',
      backgroundColor: '#FFFFFF',
    },
    inputRow: {
      flexDirection: 'row',
      gap: 10,
    },
    inputHalf: {
      flex: 1,
    },
    inputLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: '#333333',
      marginBottom: 6,
    },
    dateButton: {
      borderWidth: 1,
      borderColor: '#E0E0E0',
      borderRadius: 12,
      padding: 15,
      backgroundColor: '#FFFFFF',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    dateText: {
      fontSize: 16,
      color: '#333333',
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
      borderColor: '#E0E0E0',
      backgroundColor: '#F5F5F5',
    },
    interestChipSelected: {
      backgroundColor: '#007AFF',
      borderColor: '#007AFF',
    },
    interestText: {
      fontSize: 14,
      color: '#333333',
      fontWeight: '500',
    },
    interestTextSelected: {
      color: '#FFFFFF',
      fontWeight: '600',
    },
    textArea: {
      borderWidth: 1,
      borderColor: '#E0E0E0',
      borderRadius: 12,
      padding: 15,
      fontSize: 16,
      color: '#333333',
      backgroundColor: '#FFFFFF',
      height: 80,
      textAlignVertical: 'top',
    },
    button: {
      backgroundColor: '#007AFF',
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginTop: 20,
      marginBottom: 20,
      shadowColor: '#007AFF',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 6,
    },
    buttonDisabled: {
      backgroundColor: '#6C757D',
      shadowOpacity: 0.1,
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
    mapLoadingContainer: {
      height: 250,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#F8F9FA',
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: '#E9ECEF',
    },
    mapLoadingText: {
      marginTop: 10,
      fontSize: 14,
      color: '#6C757D',
    },
    mapWrapper: {
      borderRadius: 12,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: '#E9ECEF',
      marginBottom: 12,
    },
    destinationInfo: {
      backgroundColor: '#F8F9FA',
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: '#E9ECEF',
    },
    destinationInfoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
    },
    destinationInfoText: {
      fontSize: 14,
      marginLeft: 8,
      color: '#495057',
    },
  });

  return (
    <Modal visible={true} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Drag Handle */}
          <View style={styles.dragHandle} />
          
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
                  <Text style={styles.inputLabel}>Duration (Days)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter days"
                    placeholderTextColor="#999999"
                    value={duration}
                    onChangeText={setDuration}
                    keyboardType="numeric"
                    maxLength={2}
                  />
                </View>
                <View style={styles.inputHalf}>
                  <Text style={styles.inputLabel}>Number of People</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter people"
                    placeholderTextColor="#999999"
                    value={people}
                    onChangeText={setPeople}
                    keyboardType="numeric"
                    maxLength={2}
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
                  Destination Map - {destination}
                </Text>
                {isLoadingCity ? (
                  <View style={styles.mapLoadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.mapLoadingText}>
                      Loading destination map...
                    </Text>
                  </View>
                ) : (
                  <View style={styles.mapWrapper}>
                    <PlacesMap
                      places={destinationCity ? [
                        {
                          id: 'destination_center',
                          name: destination,
                          latitude: destinationCity.latitude || 28.6139,
                          longitude: destinationCity.longitude || 77.2090,
                          category: 'destination',
                          rating: 4.5,
                          address: `${destination}, ${destinationCity.country || 'India'}`,
                        }
                      ] : []}
                      initialRegion={{
                        latitude: destinationCity?.latitude || 28.6139,
                        longitude: destinationCity?.longitude || 77.2090,
                        latitudeDelta: 0.1,
                        longitudeDelta: 0.1,
                      }}
                      height={250}
                      showControls={true}
                      onPlacePress={(place) => {
                        console.log('Destination selected:', place.name);
                      }}
                    />
                  </View>
                )}
                {destinationCity && (
                  <View style={styles.destinationInfo}>
                    <View style={styles.destinationInfoRow}>
                      <Ionicons name="location" size={16} color="#007AFF" />
                      <Text style={styles.destinationInfoText}>
                        {destinationCity.country || 'India'}
                      </Text>
                    </View>
                    {destinationCity.population && (
                      <View style={styles.destinationInfoRow}>
                        <Ionicons name="people" size={16} color="#007AFF" />
                        <Text style={styles.destinationInfoText}>
                          Population: {destinationCity.population.toLocaleString()}
                        </Text>
                      </View>
                    )}
                  </View>
                )}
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
