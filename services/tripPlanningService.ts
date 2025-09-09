import axios from 'axios';
import Constants from 'expo-constants';
import { createError, ErrorSeverity } from '../utils/errorHandler';

const PERPLEXITY_API_KEY = Constants.expoConfig?.extra?.PERPLEXITY_API_KEY || process.env.PERPLEXITY_API_KEY;

export interface TripPlanningRequest {
  destination: string;
  startLocation: string;
  duration: number; // days
  people: number;
  startDate: string;
  budget?: number;
  preferences?: string; // additional details like "bike trip", "luxury", etc.
  interests?: string[]; // e.g., ["culture", "adventure", "food"]
}

export interface TripDay {
  day: number;
  date: string;
  places: TripPlace[];
  activities: string[];
  meals: {
    breakfast?: string;
    lunch?: string;
    dinner?: string;
  };
  transportation: string;
  estimatedCost: number;
}

export interface TripPlace {
  name: string;
  description: string;
  category: string;
  rating: number;
  estimatedTime: string;
  entryFee: string;
  bestTimeToVisit: string;
  highlights: string[];
  tips: string[];
  coordinates?: string;
  imageUrl?: string;
}

export interface Accommodation {
  name: string;
  type: string; // hotel, hostel, resort, etc.
  price: number; // per night
  rating: number;
  location: string;
  amenities: string[];
  bookingLink?: string;
}

export interface Transportation {
  type: string;
  description: string;
  cost: number;
  duration: string;
  pros: string[];
  cons: string[];
}

export interface TripPlan {
  destination: string;
  startLocation: string;
  duration: number;
  people: number;
  startDate: string;
  endDate: string;
  totalBudget: number;
  days: TripDay[];
  accommodations: Accommodation[];
  transportation: Transportation[];
  summary: {
    totalCost: number;
    costBreakdown: {
      accommodation: number;
      transportation: number;
      activities: number;
      food: number;
      miscellaneous: number;
    };
    highlights: string[];
    tips: string[];
    recommendations: string[];
  };
  createdAt: string;
}

// Cache for trip plans
const tripPlanCache = new Map<string, { data: TripPlan; timestamp: number }>();
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export const tripPlanningService = {
  generateTripPlan: async (request: TripPlanningRequest): Promise<TripPlan> => {
    const startTime = console.time('Trip Planning');
    
    // Create cache key
    const cacheKey = `${request.destination}-${request.duration}-${request.people}-${request.startDate}-${request.budget || 'no-budget'}`;
    
    // Check cache first
    const cached = tripPlanCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log('Using cached trip plan for:', cacheKey);
      console.timeEnd('Trip Planning');
      return cached.data;
    }
    
    try {
      if (!PERPLEXITY_API_KEY) {
        throw new Error('PERPLEXITY_API_KEY is not configured. Please add your Perplexity API key to the .env file.');
      }

      // Create comprehensive prompt for trip planning
      const prompt = `Create a detailed ${request.duration}-day trip plan for ${request.people} people traveling from ${request.startLocation} to ${request.destination} starting on ${request.startDate}${request.budget ? ` with a budget of ₹${request.budget}` : ''}${request.preferences ? `. Special requirements: ${request.preferences}` : ''}.

Please provide a comprehensive trip plan in the following JSON format:

{
  "destination": "${request.destination}",
  "startLocation": "${request.startLocation}",
  "duration": ${request.duration},
  "people": ${request.people},
  "startDate": "${request.startDate}",
  "endDate": "calculated end date",
  "totalBudget": ${request.budget || 0},
  "days": [
    {
      "day": 1,
      "date": "start date",
      "places": [
        {
          "name": "Place name",
          "description": "Brief description",
          "category": "Historical/Cultural/Adventure/etc",
          "rating": 4.5,
          "estimatedTime": "2-3 hours",
          "entryFee": "₹50-100",
          "bestTimeToVisit": "Morning/Afternoon/Evening",
          "highlights": ["key highlights"],
          "tips": ["practical tips"]
        }
      ],
      "activities": ["morning activity", "afternoon activity", "evening activity"],
      "meals": {
        "breakfast": "suggestion with location",
        "lunch": "suggestion with location", 
        "dinner": "suggestion with location"
      },
      "transportation": "how to get around",
      "estimatedCost": 1500
    }
  ],
  "accommodations": [
    {
      "name": "Hotel/Resort name",
      "type": "hotel/resort/hostel",
      "price": 2500,
      "rating": 4.2,
      "location": "area description",
      "amenities": ["wifi", "pool", "restaurant"],
      "bookingLink": "optional booking link"
    }
  ],
  "transportation": [
    {
      "type": "Flight/Train/Bus",
      "description": "details",
      "cost": 5000,
      "duration": "2 hours",
      "pros": ["advantages"],
      "cons": ["disadvantages"]
    }
  ],
  "summary": {
    "totalCost": 25000,
    "costBreakdown": {
      "accommodation": 8000,
      "transportation": 6000,
      "activities": 4000,
      "food": 5000,
      "miscellaneous": 2000
    },
    "highlights": ["top 3 highlights of the trip"],
    "tips": ["important travel tips"],
    "recommendations": ["final recommendations"]
  }
}

Make sure to:
1. Include realistic costs in Indian Rupees (₹)
2. Provide practical, actionable advice
3. Consider the number of people for group activities and costs
4. Include both popular attractions and hidden gems
5. Provide specific meal recommendations with locations
6. Include transportation options with pros/cons
7. Make the plan realistic and achievable
8. Include safety tips and local customs
9. Provide booking links where possible
10. Consider the start location for transportation planning

Keep the response focused and practical. No citations needed.`;

      const response = await axios.post(
        'https://api.perplexity.ai/chat/completions',
        {
          search_mode: 'web',
          reasoning_effort: 'medium',
          temperature: 0.3,
          top_p: 0.9,
          return_images: false,
          return_related_questions: false,
          model: 'sonar',
          messages: [{ role: 'user', content: prompt }],
          web_search_options: {
            search_context_size: 'high',
          },
        },
        {
          headers: {
            'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('Perplexity API response status:', response.status);

      const content = response.data.choices[0].message.content;
      let tripPlan: any;

      try {
        // Extract JSON from the response - try multiple approaches
        let jsonString = content;
        
        // Remove any markdown code blocks
        jsonString = jsonString.replace(/```json\s*/g, '').replace(/```\s*/g, '');
        
        // First, try to find complete JSON object
        const jsonMatch = jsonString.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          jsonString = jsonMatch[0];
        }
        
        // Remove any leading/trailing text that might interfere
        const firstBrace = jsonString.indexOf('{');
        const lastBrace = jsonString.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
          jsonString = jsonString.substring(firstBrace, lastBrace + 1);
        }
        
        // Check if JSON is complete by counting braces
        const openBraces = (jsonString.match(/\{/g) || []).length;
        const closeBraces = (jsonString.match(/\}/g) || []).length;
        
        if (openBraces !== closeBraces) {
          console.warn('⚠️ Incomplete JSON detected, attempting to fix...');
          
          // Try to fix incomplete JSON by adding missing closing braces
          const missingBraces = openBraces - closeBraces;
          jsonString += '}'.repeat(missingBraces);
          
          // Try parsing again
          try {
            tripPlan = JSON.parse(jsonString);
          } catch (fixError) {
            console.warn('⚠️ Could not fix JSON, using fallback');
            return createFallbackTripPlan(request);
          }
        } else {
          tripPlan = JSON.parse(jsonString);
        }

        // Clean and validate the trip plan
        tripPlan = cleanTripPlanData(tripPlan);
        
        // Add metadata
        tripPlan.createdAt = new Date().toISOString();

        // Cache the result
        tripPlanCache.set(cacheKey, {
          data: tripPlan,
          timestamp: Date.now()
        });

        console.timeEnd('Trip Planning');
        return tripPlan;

      } catch (parseError) {
        const appError = createError(parseError, 'TripPlanningService.generateTripPlan.parse', ErrorSeverity.MEDIUM);
        console.error('JSON parsing error:', appError);
        console.log('Raw content sample:', content.substring(0, 500));

        // Return fallback trip plan
        return createFallbackTripPlan(request);
      }

    } catch (error: any) {
      console.timeEnd('Trip Planning');
      const appError = createError(error, 'TripPlanningService.generateTripPlan', ErrorSeverity.MEDIUM);
      console.error('Error generating trip plan:', appError);

      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
      }

      // Return fallback trip plan
      return createFallbackTripPlan(request);
    }
  },

  // Get quick trip suggestions for a destination
  getQuickSuggestions: async (destination: string, duration: number): Promise<{
    topAttractions: string[];
    bestTimeToVisit: string;
    estimatedBudget: string;
    quickTips: string[];
  }> => {
    try {
      if (!PERPLEXITY_API_KEY) {
        throw new Error('PERPLEXITY_API_KEY is not configured');
      }

      const prompt = `Give me quick travel suggestions for ${destination} for ${duration} days in JSON format:

{
  "topAttractions": ["attraction 1", "attraction 2", "attraction 3"],
  "bestTimeToVisit": "season and months",
  "estimatedBudget": "₹X,XXX - ₹X,XXX per person",
  "quickTips": ["tip 1", "tip 2", "tip 3"]
}

Keep it brief and practical.`;

      const response = await axios.post(
        'https://api.perplexity.ai/chat/completions',
        {
          search_mode: 'web',
          reasoning_effort: 'low',
          temperature: 0.2,
          top_p: 0.9,
          return_images: false,
          return_related_questions: false,
          model: 'sonar',
          messages: [{ role: 'user', content: prompt }],
        },
        {
          headers: {
            'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const content = response.data.choices[0].message.content;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return JSON.parse(content);
    } catch (error) {
      console.error('Error getting quick suggestions:', error);
      return {
        topAttractions: ['Local attractions', 'Cultural sites', 'Scenic spots'],
        bestTimeToVisit: 'Year-round destination',
        estimatedBudget: '₹2,000 - ₹5,000 per person',
        quickTips: ['Book accommodations in advance', 'Carry local currency', 'Respect local customs']
      };
    }
  }
};

// Helper function to clean trip plan data
const cleanTripPlanData = (rawData: any): TripPlan => {
  const cleaned = JSON.parse(JSON.stringify(rawData));

  // Recursive function to clean text
  const cleanText = (obj: any): any => {
    if (typeof obj === 'string') {
      return obj
        .replace(/\[\d+\]/g, '') // Remove citations
        .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
        .replace(/\*(.*?)\*/g, '$1') // Remove italic markdown
        .replace(/\s+/g, ' ') // Normalize whitespace
        .trim();
    } else if (Array.isArray(obj)) {
      return obj.map(cleanText);
    } else if (typeof obj === 'object' && obj !== null) {
      const cleanedObj: any = {};
      Object.keys(obj).forEach(key => {
        cleanedObj[key] = cleanText(obj[key]);
      });
      return cleanedObj;
    }
    return obj;
  };

  return cleanText(cleaned);
};

// Create fallback trip plan
const createFallbackTripPlan = (request: TripPlanningRequest): TripPlan => {
  const startDate = new Date(request.startDate);
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + request.duration - 1);

  return {
    destination: request.destination,
    startLocation: request.startLocation,
    duration: request.duration,
    people: request.people,
    startDate: request.startDate,
    endDate: endDate.toISOString().split('T')[0],
    totalBudget: request.budget || 0,
    days: Array.from({ length: request.duration }, (_, index) => ({
      day: index + 1,
      date: new Date(startDate.getTime() + index * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      places: [
        {
          name: `${request.destination} Attraction ${index + 1}`,
          description: `A must-visit attraction in ${request.destination}`,
          category: 'Tourist Attraction',
          rating: 4.0,
          estimatedTime: '2-3 hours',
          entryFee: '₹100-200',
          bestTimeToVisit: 'Morning',
          highlights: ['Scenic views', 'Cultural significance'],
          tips: ['Bring camera', 'Wear comfortable shoes']
        }
      ],
      activities: ['Morning sightseeing', 'Local lunch', 'Evening exploration'],
      meals: {
        breakfast: 'Local breakfast at hotel',
        lunch: 'Traditional local cuisine',
        dinner: 'Local restaurant recommendation'
      },
      transportation: 'Local transport or walking',
      estimatedCost: 1500
    })),
    accommodations: [
      {
        name: `${request.destination} Hotel`,
        type: 'hotel',
        price: 2000,
        rating: 4.0,
        location: 'City center',
        amenities: ['WiFi', 'Restaurant', 'Room service'],
        bookingLink: undefined
      }
    ],
    transportation: [
      {
        type: 'Flight',
        description: `Flight from ${request.startLocation} to ${request.destination}`,
        cost: 5000,
        duration: '2-3 hours',
        pros: ['Fast', 'Comfortable'],
        cons: ['Expensive', 'Airport transfers needed']
      }
    ],
    summary: {
      totalCost: request.budget || 25000,
      costBreakdown: {
        accommodation: 8000,
        transportation: 6000,
        activities: 4000,
        food: 5000,
        miscellaneous: 2000
      },
      highlights: [
        `Explore ${request.destination}'s rich culture`,
        'Experience local cuisine',
        'Visit historical landmarks'
      ],
      tips: [
        'Book accommodations in advance',
        'Carry local currency',
        'Respect local customs'
      ],
      recommendations: [
        'Plan your itinerary in advance',
        'Keep emergency contacts handy',
        'Enjoy the local experience'
      ]
    },
    createdAt: new Date().toISOString()
  };
};
