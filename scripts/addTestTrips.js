const { databaseManager } = require('../database/db');

// Test trip data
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
            },
            {
              name: "Colaba Causeway",
              description: "Famous shopping street with local markets",
              category: "Shopping",
              rating: 4.2,
              estimatedTime: "3 hours",
              entryFee: "Free",
              bestTimeToVisit: "Evening",
              highlights: ["Local shopping", "Street food", "Cultural experience"],
              tips: ["Bargain for better prices", "Try local street food"]
            }
          ],
          activities: ["Morning: Gateway of India visit", "Afternoon: Colaba Causeway shopping", "Evening: Marine Drive walk"],
          meals: {
            breakfast: "Local breakfast at hotel",
            lunch: "Street food at Colaba Causeway",
            dinner: "Traditional Maharashtrian cuisine at local restaurant"
          },
          transportation: "Local trains and taxis",
          estimatedCost: 15000
        },
        {
          day: 2,
          date: "2024-02-16",
          places: [
            {
              name: "Elephanta Caves",
              description: "Ancient rock-cut caves with Hindu sculptures",
              category: "Historical",
              rating: 4.3,
              estimatedTime: "4 hours",
              entryFee: "₹40",
              bestTimeToVisit: "Morning",
              highlights: ["Ancient architecture", "Hindu sculptures", "Island location"],
              tips: ["Take ferry from Gateway of India", "Wear comfortable shoes"]
            }
          ],
          activities: ["Morning: Ferry to Elephanta Caves", "Afternoon: Explore caves", "Evening: Return to Mumbai"],
          meals: {
            breakfast: "Hotel breakfast",
            lunch: "Pack lunch for Elephanta",
            dinner: "Seafood at Juhu Beach"
          },
          transportation: "Ferry and local transport",
          estimatedCost: 12000
        },
        {
          day: 3,
          date: "2024-02-17",
          places: [
            {
              name: "Bollywood Studio Tour",
              description: "Behind-the-scenes look at Bollywood filmmaking",
              category: "Entertainment",
              rating: 4.6,
              estimatedTime: "3 hours",
              entryFee: "₹800",
              bestTimeToVisit: "Morning",
              highlights: ["Film sets", "Costume displays", "Interactive experience"],
              tips: ["Book in advance", "Bring camera for photos"]
            }
          ],
          activities: ["Morning: Bollywood studio tour", "Afternoon: Last-minute shopping", "Evening: Departure"],
          meals: {
            breakfast: "Hotel breakfast",
            lunch: "Local restaurant",
            dinner: "Airport food"
          },
          transportation: "Taxi to airport",
          estimatedCost: 18000
        }
      ],
      accommodations: [
        {
          name: "Taj Mahal Palace",
          type: "hotel",
          price: 15000,
          rating: 4.8,
          location: "Colaba",
          amenities: ["WiFi", "Pool", "Restaurant", "Spa"],
          bookingLink: "https://tajhotels.com"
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
          amenities: ["WiFi", "Pool", "Restaurant", "Spa", "Beach access"],
          bookingLink: "https://tajhotels.com"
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
          amenities: ["WiFi", "Pool", "Restaurant", "Spa", "Palace tours"],
          bookingLink: "https://tajhotels.com"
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
          amenities: ["WiFi", "Restaurant", "Ayurvedic spa", "Backwater access"],
          bookingLink: "https://keralaresorts.com"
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
          amenities: ["WiFi", "Restaurant", "Adventure activities", "Mountain views"],
          bookingLink: "https://himachalresorts.com"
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

async function addTestTrips() {
  try {
    console.log('🚀 Starting to add test trips...');
    
    // Initialize database
    await databaseManager.initialize('travelexplorer.db');
    
    // Create trips table if it doesn't exist
    const db = await databaseManager.getConnection();
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS trips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        destination TEXT NOT NULL,
        start_location TEXT NOT NULL,
        start_date DATE,
        end_date DATE,
        duration INTEGER NOT NULL,
        people INTEGER NOT NULL,
        budget REAL,
        total_budget REAL,
        status TEXT DEFAULT 'planning',
        preferences TEXT,
        interests TEXT,
        trip_plan_data TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('✅ Trips table created/verified');
    
    // Insert test trips
    for (const trip of testTrips) {
      await db.runAsync(
        `INSERT INTO trips (user_id, name, description, destination, start_location, start_date, end_date, duration, people, budget, total_budget, status, preferences, interests, trip_plan_data)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        trip.userId, trip.name, trip.description, trip.destination, trip.startLocation, 
        trip.startDate, trip.endDate, trip.duration, trip.people, trip.budget, 
        trip.totalBudget, trip.status, trip.preferences, trip.interests, trip.tripPlanData
      );
      console.log(`✅ Added trip: ${trip.name}`);
    }
    
    console.log('🎉 Successfully added all test trips!');
    console.log(`📊 Total trips added: ${testTrips.length}`);
    
    // Show summary
    const allTrips = await db.getAllAsync('SELECT name, destination, status FROM trips ORDER BY created_at DESC');
    console.log('\n📋 Trip Summary:');
    allTrips.forEach((trip, index) => {
      console.log(`${index + 1}. ${trip.name} (${trip.destination}) - ${trip.status}`);
    });
    
  } catch (error) {
    console.error('❌ Error adding test trips:', error);
  } finally {
    await databaseManager.close();
  }
}

// Run the script
if (require.main === module) {
  addTestTrips();
}

module.exports = { addTestTrips, testTrips };
