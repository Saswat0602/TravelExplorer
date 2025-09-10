import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { createTrip } from '../database/Repository/tripRepository';
import { useTheme } from '../hooks/useThemeColor';

interface TestDataButtonProps {
  onDataAdded?: () => void;
}

export const TestDataButton: React.FC<TestDataButtonProps> = ({ onDataAdded }) => {
  const theme = useTheme();
  const [isAdding, setIsAdding] = useState(false);

  const testTrips = [
    {
      userId: 1,
      name: "Mumbai Adventure - 3 Days",
      description: "Explore the vibrant city of Mumbai with its rich culture, delicious street food, and iconic landmarks",
      destination: "Mumbai",
      startLocation: "Delhi",
      startDate: "2024-02-15",
      endDate: "2024-02-17",
      duration: 3,
      people: 2,
      budget: 25000,
      totalBudget: 45000,
      status: "planning",
      preferences: "Street food tour, Bollywood experience",
      interests: JSON.stringify(["Culture & History", "Food & Dining", "Photography"]),
      tripPlanData: JSON.stringify({
        destination: "Mumbai",
        startLocation: "Delhi",
        duration: 3,
        people: 2,
        startDate: "2024-02-15",
        endDate: "2024-02-17",
        totalBudget: 45000,
        days: [
          {
            day: 1,
            date: "2024-02-15",
            places: [
              {
                name: "Gateway of India",
                description: "Iconic monument overlooking the Arabian Sea",
                category: "Historical",
                rating: 4.5,
                estimatedTime: "2 hours",
                entryFee: "Free",
                bestTimeToVisit: "Morning",
                highlights: ["Historical significance", "Sea views", "Photo opportunities"],
                tips: ["Visit early to avoid crowds", "Bring camera"]
              }
            ],
            activities: ["Morning: Gateway of India visit", "Afternoon: Colaba Causeway shopping"],
            meals: {
              breakfast: "Local breakfast at hotel",
              lunch: "Street food at Colaba Causeway",
              dinner: "Traditional Maharashtrian cuisine"
            },
            transportation: "Local trains and taxis",
            estimatedCost: 15000
          }
        ],
        accommodations: [
          {
            name: "Taj Mahal Palace",
            type: "hotel",
            price: 15000,
            rating: 4.8,
            location: "Colaba",
            amenities: ["WiFi", "Pool", "Restaurant", "Spa"]
          }
        ],
        transportation: [
          {
            type: "Flight",
            description: "Round trip from Delhi to Mumbai",
            cost: 15000,
            duration: "2 hours",
            pros: ["Fast", "Comfortable"],
            cons: ["Expensive", "Airport transfers needed"]
          }
        ],
        summary: {
          totalCost: 45000,
          costBreakdown: {
            accommodation: 30000,
            transportation: 15000,
            activities: 8000,
            food: 12000,
            miscellaneous: 5000
          },
          highlights: [
            "Explore iconic Gateway of India",
            "Visit ancient Elephanta Caves",
            "Experience Bollywood magic"
          ],
          tips: [
            "Book accommodations in advance",
            "Use local trains for budget travel",
            "Try authentic street food"
          ],
          recommendations: [
            "Plan for traffic delays",
            "Carry cash for local markets",
            "Respect local customs"
          ]
        },
        createdAt: new Date().toISOString()
      })
    },
    {
      userId: 1,
      name: "Goa Beach Paradise - 4 Days",
      description: "Relax on beautiful beaches, enjoy water sports, and experience Goan culture",
      destination: "Goa",
      startLocation: "Mumbai",
      startDate: "2024-03-10",
      endDate: "2024-03-13",
      duration: 4,
      people: 4,
      budget: 30000,
      totalBudget: 55000,
      status: "confirmed",
      preferences: "Beach activities, water sports, nightlife",
      interests: JSON.stringify(["Beaches & Water", "Adventure & Sports", "Nightlife"]),
      tripPlanData: JSON.stringify({
        destination: "Goa",
        startLocation: "Mumbai",
        duration: 4,
        people: 4,
        startDate: "2024-03-10",
        endDate: "2024-03-13",
        totalBudget: 55000,
        days: [
          {
            day: 1,
            date: "2024-03-10",
            places: [
              {
                name: "Calangute Beach",
                description: "Popular beach with water sports and restaurants",
                category: "Beach",
                rating: 4.4,
                estimatedTime: "Full day",
                entryFee: "Free",
                bestTimeToVisit: "Morning",
                highlights: ["Water sports", "Beach shacks", "Shopping"],
                tips: ["Apply sunscreen", "Bargain for water sports"]
              }
            ],
            activities: ["Beach relaxation", "Water sports", "Beach shack dining"],
            meals: {
              breakfast: "Hotel breakfast",
              lunch: "Beach shack seafood",
              dinner: "Local Goan restaurant"
            },
            transportation: "Rental bike",
            estimatedCost: 12000
          }
        ],
        accommodations: [
          {
            name: "Taj Exotica Resort",
            type: "resort",
            price: 12000,
            rating: 4.7,
            location: "Benaulim Beach",
            amenities: ["WiFi", "Pool", "Restaurant", "Spa", "Beach access"]
          }
        ],
        transportation: [
          {
            type: "Flight",
            description: "Round trip from Mumbai to Goa",
            cost: 20000,
            duration: "1.5 hours",
            pros: ["Fast", "Comfortable"],
            cons: ["Expensive"]
          }
        ],
        summary: {
          totalCost: 55000,
          costBreakdown: {
            accommodation: 48000,
            transportation: 20000,
            activities: 15000,
            food: 18000,
            miscellaneous: 8000
          },
          highlights: [
            "Relax on beautiful beaches",
            "Enjoy water sports",
            "Experience Goan nightlife"
          ],
          tips: [
            "Rent bikes for local transport",
            "Try local seafood",
            "Visit during dry season"
          ],
          recommendations: [
            "Book water sports in advance",
            "Carry beach essentials",
            "Respect beach rules"
          ]
        },
        createdAt: new Date().toISOString()
      })
    },
    {
      userId: 1,
      name: "Rajasthan Heritage Tour - 5 Days",
      description: "Explore the royal heritage of Rajasthan with palaces, forts, and desert experiences",
      destination: "Rajasthan",
      startLocation: "Delhi",
      startDate: "2024-04-05",
      endDate: "2024-04-09",
      duration: 5,
      people: 2,
      budget: 40000,
      totalBudget: 75000,
      status: "completed",
      preferences: "Heritage sites, desert safari, cultural experiences",
      interests: JSON.stringify(["Culture & History", "Adventure & Sports", "Photography"]),
      tripPlanData: JSON.stringify({
        destination: "Rajasthan",
        startLocation: "Delhi",
        duration: 5,
        people: 2,
        startDate: "2024-04-05",
        endDate: "2024-04-09",
        totalBudget: 75000,
        days: [
          {
            day: 1,
            date: "2024-04-05",
            places: [
              {
                name: "Amber Fort",
                description: "Magnificent fort with stunning architecture",
                category: "Historical",
                rating: 4.6,
                estimatedTime: "3 hours",
                entryFee: "₹500",
                bestTimeToVisit: "Morning",
                highlights: ["Architecture", "Elephant ride", "Palace views"],
                tips: ["Arrive early", "Take elephant ride", "Wear comfortable shoes"]
              }
            ],
            activities: ["Fort exploration", "Elephant ride", "Local market visit"],
            meals: {
              breakfast: "Hotel breakfast",
              lunch: "Traditional Rajasthani thali",
              dinner: "Local restaurant"
            },
            transportation: "Private car",
            estimatedCost: 15000
          }
        ],
        accommodations: [
          {
            name: "Rambagh Palace",
            type: "palace hotel",
            price: 25000,
            rating: 4.9,
            location: "Jaipur",
            amenities: ["WiFi", "Pool", "Restaurant", "Spa", "Palace tours"]
          }
        ],
        transportation: [
          {
            type: "Train",
            description: "Round trip from Delhi to Rajasthan",
            cost: 8000,
            duration: "6 hours",
            pros: ["Scenic route", "Comfortable"],
            cons: ["Longer duration"]
          }
        ],
        summary: {
          totalCost: 75000,
          costBreakdown: {
            accommodation: 125000,
            transportation: 8000,
            activities: 20000,
            food: 15000,
            miscellaneous: 12000
          },
          highlights: [
            "Explore magnificent forts",
            "Experience desert safari",
            "Stay in palace hotels"
          ],
          tips: [
            "Book palace stays in advance",
            "Carry light cotton clothes",
            "Try local cuisine"
          ],
          recommendations: [
            "Visit during winter months",
            "Hire local guide for forts",
            "Experience cultural shows"
          ]
        },
        createdAt: new Date().toISOString()
      })
    },
    {
      userId: 1,
      name: "Kerala Backwaters - 3 Days",
      description: "Cruise through backwaters, enjoy Ayurvedic treatments, and experience Kerala's natural beauty",
      destination: "Kerala",
      startLocation: "Bangalore",
      startDate: "2024-05-20",
      endDate: "2024-05-22",
      duration: 3,
      people: 2,
      budget: 20000,
      totalBudget: 35000,
      status: "planning",
      preferences: "Backwater cruise, Ayurvedic spa, nature photography",
      interests: JSON.stringify(["Nature & Wildlife", "Culture & History", "Photography"]),
      tripPlanData: JSON.stringify({
        destination: "Kerala",
        startLocation: "Bangalore",
        duration: 3,
        people: 2,
        startDate: "2024-05-20",
        endDate: "2024-05-22",
        totalBudget: 35000,
        days: [
          {
            day: 1,
            date: "2024-05-20",
            places: [
              {
                name: "Alleppey Backwaters",
                description: "Scenic backwater cruise on traditional houseboat",
                category: "Nature",
                rating: 4.7,
                estimatedTime: "Full day",
                entryFee: "₹8000 per boat",
                bestTimeToVisit: "Morning",
                highlights: ["Backwater views", "Traditional houseboat", "Local villages"],
                tips: ["Book houseboat in advance", "Carry camera", "Enjoy local cuisine"]
              }
            ],
            activities: ["Backwater cruise", "Village visits", "Traditional meals"],
            meals: {
              breakfast: "Hotel breakfast",
              lunch: "Traditional Kerala meal on boat",
              dinner: "Local restaurant"
            },
            transportation: "Houseboat",
            estimatedCost: 12000
          }
        ],
        accommodations: [
          {
            name: "Backwater Resort",
            type: "resort",
            price: 8000,
            rating: 4.5,
            location: "Alleppey",
            amenities: ["WiFi", "Restaurant", "Ayurvedic spa", "Backwater access"]
          }
        ],
        transportation: [
          {
            type: "Flight",
            description: "Round trip from Bangalore to Kerala",
            cost: 12000,
            duration: "1 hour",
            pros: ["Fast", "Comfortable"],
            cons: ["Expensive"]
          }
        ],
        summary: {
          totalCost: 35000,
          costBreakdown: {
            accommodation: 24000,
            transportation: 12000,
            activities: 16000,
            food: 8000,
            miscellaneous: 5000
          },
          highlights: [
            "Cruise through backwaters",
            "Experience Ayurvedic treatments",
            "Enjoy Kerala's natural beauty"
          ],
          tips: [
            "Book houseboat in advance",
            "Try Ayurvedic treatments",
            "Carry light clothes"
          ],
          recommendations: [
            "Visit during monsoon for lush greenery",
            "Try local seafood",
            "Experience cultural performances"
          ]
        },
        createdAt: new Date().toISOString()
      })
    },
    {
      userId: 1,
      name: "Himachal Adventure - 6 Days",
      description: "Mountain trekking, adventure sports, and scenic beauty of Himachal Pradesh",
      destination: "Himachal Pradesh",
      startLocation: "Delhi",
      startDate: "2024-06-15",
      endDate: "2024-06-20",
      duration: 6,
      people: 3,
      budget: 35000,
      totalBudget: 65000,
      status: "confirmed",
      preferences: "Trekking, adventure sports, mountain views",
      interests: JSON.stringify(["Adventure & Sports", "Nature & Wildlife", "Photography"]),
      tripPlanData: JSON.stringify({
        destination: "Himachal Pradesh",
        startLocation: "Delhi",
        duration: 6,
        people: 3,
        startDate: "2024-06-15",
        endDate: "2024-06-20",
        totalBudget: 65000,
        days: [
          {
            day: 1,
            date: "2024-06-15",
            places: [
              {
                name: "Manali",
                description: "Popular hill station with adventure activities",
                category: "Adventure",
                rating: 4.5,
                estimatedTime: "Full day",
                entryFee: "Free",
                bestTimeToVisit: "Morning",
                highlights: ["Mountain views", "Adventure sports", "Local markets"],
                tips: ["Carry warm clothes", "Book activities in advance", "Try local food"]
              }
            ],
            activities: ["Mountain trekking", "Adventure sports", "Local market visit"],
            meals: {
              breakfast: "Hotel breakfast",
              lunch: "Local Himachali cuisine",
              dinner: "Mountain restaurant"
            },
            transportation: "Private car",
            estimatedCost: 10000
          }
        ],
        accommodations: [
          {
            name: "Mountain Resort",
            type: "resort",
            price: 12000,
            rating: 4.6,
            location: "Manali",
            amenities: ["WiFi", "Restaurant", "Adventure activities", "Mountain views"]
          }
        ],
        transportation: [
          {
            type: "Bus",
            description: "Round trip from Delhi to Himachal",
            cost: 6000,
            duration: "12 hours",
            pros: ["Scenic route", "Budget-friendly"],
            cons: ["Long duration", "Less comfortable"]
          }
        ],
        summary: {
          totalCost: 65000,
          costBreakdown: {
            accommodation: 72000,
            transportation: 6000,
            activities: 25000,
            food: 15000,
            miscellaneous: 10000
          },
          highlights: [
            "Experience mountain trekking",
            "Enjoy adventure sports",
            "Witness scenic beauty"
          ],
          tips: [
            "Carry proper trekking gear",
            "Book accommodations in advance",
            "Check weather conditions"
          ],
          recommendations: [
            "Visit during summer months",
            "Try local adventure activities",
            "Experience mountain culture"
          ]
        },
        createdAt: new Date().toISOString()
      })
    }
  ];

  const handleAddTestData = async () => {
    Alert.alert(
      'Add Test Data',
      'This will add 5 sample trips for testing purposes. Continue?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Add Test Data',
          onPress: async () => {
            try {
              setIsAdding(true);
              
              for (const trip of testTrips) {
                await createTrip(trip);
              }
              
              Alert.alert(
                'Success!',
                '5 test trips have been added successfully!',
                [{ text: 'OK' }]
              );
              
              if (onDataAdded) {
                onDataAdded();
              }
            } catch (error) {
              console.error('Error adding test data:', error);
              Alert.alert(
                'Error',
                'Failed to add test data. Please try again.',
                [{ text: 'OK' }]
              );
            } finally {
              setIsAdding(false);
            }
          },
        },
      ]
    );
  };

  const styles = StyleSheet.create({
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 8,
      backgroundColor: theme.tint + '20',
      borderWidth: 1,
      borderColor: theme.tint,
      marginVertical: 8,
    },
    buttonText: {
      color: theme.tint,
      fontSize: 14,
      fontWeight: '600',
      marginLeft: 8,
    },
    loadingText: {
      color: theme.tint,
      fontSize: 14,
      fontWeight: '600',
      marginLeft: 8,
    },
  });

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handleAddTestData}
      disabled={isAdding}
    >
      {isAdding ? (
        <>
          <ActivityIndicator size="small" color={theme.tint} />
          <Text style={styles.loadingText}>Adding Test Data...</Text>
        </>
      ) : (
        <>
          <Ionicons name="add-circle-outline" size={20} color={theme.tint} />
          <Text style={styles.buttonText}>Add Test Trips (Dev Only)</Text>
        </>
      )}
    </TouchableOpacity>
  );
};
