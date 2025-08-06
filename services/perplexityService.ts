import axios from 'axios';
import Constants from 'expo-constants';

const PERPLEXITY_API_KEY = Constants.expoConfig?.extra?.PERPLEXITY_API_KEY || process.env.PERPLEXITY_API_KEY;

// Simple cache for city data
const cityCache = new Map<string, { data: CityInfo; timestamp: number }>();
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

export interface CityInfo {
  name: string;
  description: string;
  detailedDescription: string;
  highlights: string[];
  bestTimeToVisit: {
    season: string;
    months: string;
    description: string;
    temperature: string;
    pros: string[];
    cons: string[];
  };
  topAttractions: {
    name: string;
    description: string;
    category: string;
    rating: number;
    estimatedTime: string;
    entryFee: string;
    bestTimeToVisit: string;
    highlights: string[];
    tips: string[];
  }[];
  scenicViewpoints: {
    name: string;
    description: string;
    location: string;
    bestTimeToVisit: string;
    howToReach: string;
    highlights: string[];
  }[];
  localCuisine: {
    name: string;
    description: string;
    price: string;
    whereToTry: string;
    mustTry: boolean;
    type: string;
  }[];

  attractions: {
    name: string;
    description: string;
    category: string;
    rating: number;
    estimatedTime: string;
    entryFee: string;
    imageUrl: string;
    coordinates?: string;
  }[];
  culture: {
    overview: string;
    traditions: string[];
    festivals: {
      name: string;
      time: string;
      description: string;
    }[];
    etiquette: string[];
  };
  transportation: {
    overview: string;
    options: {
      type: string;
      description: string;
      cost: string;
      pros: string[];
      cons: string[];
    }[];
    tips: string[];
  };
  heroImages: string[];
  imageUrls: string[];
  culturalHeritage: {
    name: string;
    description: string;
    significance: string;
    visitingHours: string;
    imageUrl: string;
    category: string;
  }[];
  popularPlaces: {
    name: string;
    description: string;
    category: string;
    bestTimeToVisit: string;
    imageUrl: string;
    activities: string[];
  }[];
  locationDetails: {
    coordinates: string;
    timezone: string;
    language: string[];
    currency: string;
    population: string;
    area: string;
    elevation: string;
    climate: string;
  };
  weatherInfo: {
    general: string;
    seasons: {
      season: string;
      months: string;
      temperature: string;
      rainfall: string;
      humidity: string;
      description: string;
      activities: string[];
    }[];
    bestWeatherMonths: string[];
  };
  safetyTips: {
    general: string[];
    health: string[];
    security: string[];
    emergency: {
      police: string;
      medical: string;
      fire: string;
    };
  };
  travelTips: {
    planning: string[];
    packing: string[];
    cultural: string[];
    budget: string[];
    photography: string[];
    safety: string[];
    transportation: string[];
  };

  nightlife: {
    overview: string;
    areas: string[];
    types: string[];
    tips: string[];
  };
  shopping: {
    overview: string;
    areas: string[];
    specialties: string[];
    tips: string[];
  };
  dayTrips: {
    name: string;
    distance: string;
    description: string;
    duration: string;
    highlights: string[];
  }[];
}

// Enhanced helper function to clean and structure data
const cleanCityData = (rawData: any): any => {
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

// Generate travel-optimized image URLs
const generateImageUrls = (cityName: string, category: string = 'city'): string[] => {
  const baseUrls = {
    hero: [
      `https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&h=800&fit=crop&q=80`,
      `https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1200&h=800&fit=crop&q=80`,
      `https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=800&fit=crop&q=80`,
      `https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1200&h=800&fit=crop&q=80`,
      `https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=1200&h=800&fit=crop&q=80`
    ],
    gallery: [
      `https://images.unsplash.com/photo-1448932223592-d1fc686e76ea?w=800&h=600&fit=crop&q=80`,
      `https://images.unsplash.com/photo-1465778893808-9b3d1b443be4?w=800&h=600&fit=crop&q=80`,
      `https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&h=600&fit=crop&q=80`,
      `https://images.unsplash.com/photo-1520637836862-4d197d17c338?w=800&h=600&fit=crop&q=80`,
      `https://images.unsplash.com/photo-1539650116574-75c0c6d88e4b?w=800&h=600&fit=crop&q=80`,
      `https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&h=600&fit=crop&q=80`,
      `https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop&q=80`,
      `https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=800&h=600&fit=crop&q=80`
    ]
  };

  return category === 'hero' ? baseUrls.hero : baseUrls.gallery;
};

export const perplexityService = {
  testAPI: async (): Promise<boolean> => {
    const startTime = console.time('Perplexity API Test');
    try {
      if (!PERPLEXITY_API_KEY) {
        console.error('PERPLEXITY_API_KEY not found');
        return false;
      }

      const response = await axios.post(
        'https://api.perplexity.ai/chat/completions',
        {
          search_mode: 'web',
          reasoning_effort: 'minimal', // Fastest response
          temperature: 0.2,
          top_p: 0.9,
          return_images: false, // Disabled for faster response
          return_related_questions: false,
          model: 'sonar',
          messages: [{ role: 'user', content: 'Hello, test message' }],
        },
        {
          headers: {
            'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.timeEnd('Perplexity API Test');
      console.log('API test successful:', response.status);
      return true;
    } catch (error: any) {
      console.timeEnd('Perplexity API Test');
      console.error('API test failed:', error.response?.data || error.message);
      return false;
    }
  },

  getCityInfo: async (cityName: string, country?: string): Promise<CityInfo> => {
    const startTime = console.time('Perplexity City Info');
    
    const location = country ? `${cityName}, ${country}` : cityName;
    
    // Check cache first
    const cached = cityCache.get(location);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log('Using cached data for:', location);
      console.timeEnd('Perplexity City Info');
      return cached.data;
    }
    
    try {
      if (!PERPLEXITY_API_KEY) {
        throw new Error('PERPLEXITY_API_KEY is not configured. Please add your Perplexity API key to the .env file.');
      }

      // Ultra-fast prompt for any city
      const prompt = `Quick travel info for ${location} in JSON:

{
  "description": "Brief overview",
  "detailedDescription": "What makes it special",
  "highlights": ["5 highlights"],
  "topAttractions": [{"name": "Name", "description": "Brief", "category": "Type", "rating": 4.5, "estimatedTime": "2h", "entryFee": "Cost", "bestTimeToVisit": "Time", "highlights": ["What to see"], "tips": ["Tips"]}],
  "scenicViewpoints": [{"name": "Name", "description": "Brief", "location": "Where", "bestTimeToVisit": "Time", "howToReach": "How", "highlights": ["Views"]}],
  "localCuisine": [{"name": "Dish", "description": "Brief", "price": "Cost", "whereToTry": "Where", "mustTry": true, "type": "Type"}],
  "travelTips": {"planning": ["3 tips"], "cultural": ["3 tips"], "safety": ["3 tips"], "transportation": ["3 tips"]},
  "bestTimeToVisit": {"season": "Season", "months": "Months", "description": "Why", "temperature": "Temp", "pros": ["2 pros"], "cons": ["2 cons"]},
  "culture": {"overview": "Overview", "traditions": ["3 traditions"], "etiquette": ["3 tips"]},
  "transportation": {"overview": "Overview", "options": [{"type": "Type", "description": "How", "cost": "Cost", "pros": ["2 pros"], "cons": ["2 cons"]}]}
}

Be concise. No citations.`;

      const response = await axios.post(
        'https://api.perplexity.ai/chat/completions',
        {
          search_mode: 'web',
          reasoning_effort: 'low', // Reduced for faster response
          temperature: 0.1,
          top_p: 0.9,
          return_images: false, // Disabled for faster response
          return_related_questions: false,
          model: 'sonar',
          messages: [{ role: 'user', content: prompt }],
          web_search_options: {
            search_context_size: 'medium', // Reduced for faster response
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
      let cityInfo: any;

      try {
        // Extract JSON from the response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          cityInfo = JSON.parse(jsonMatch[0]);
        } else {
          cityInfo = JSON.parse(content);
        }

        // Clean the parsed data
        cityInfo = cleanCityData(cityInfo);

      } catch (parseError) {
        console.error('JSON parsing error:', parseError);
        console.log('Raw content sample:', content.substring(0, 500));

        // Enhanced fallback with comprehensive travel data
        cityInfo = createFallbackCityData(cityName);
      }

      // Ensure all required fields are present and add images
      const enhancedCityInfo = {
        name: cityName,
        heroImages: generateImageUrls(cityName, 'hero'),
        imageUrls: generateImageUrls(cityName, 'gallery'),
        ...cityInfo,
      };

      // Validate and fill missing required fields
      const result = validateAndEnhanceCityInfo(enhancedCityInfo, cityName);
      
      console.timeEnd('Perplexity City Info');
      return result;

    } catch (error: any) {
      console.timeEnd('Perplexity City Info');
      console.error('Error getting city info from Perplexity:', error);

      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
      }

      // Return comprehensive fallback
      return createFallbackCityData(cityName);
    }
  }
};

// Create comprehensive fallback data
const createFallbackCityData = (cityName: string): CityInfo => ({
  name: cityName,
  description: `Discover ${cityName}, a captivating destination that offers visitors an authentic blend of culture, history, and modern attractions.`,
  detailedDescription: `${cityName} is a remarkable city that seamlessly combines historical significance with contemporary charm. Known for its distinctive architecture, vibrant local culture, and warm hospitality, this destination provides travelers with unforgettable experiences. Whether you're exploring ancient landmarks, sampling local cuisine, or immersing yourself in the bustling street life, ${cityName} offers something special for every type of traveler.`,
  highlights: ['Historical architecture', 'Local markets and cuisine', 'Cultural landmarks', 'Scenic viewpoints', 'Traditional crafts'],

  bestTimeToVisit: {
    season: 'Spring/Fall',
    months: 'March-May, September-November',
    description: 'Pleasant weather with comfortable temperatures and fewer crowds',
    temperature: '18-25°C (64-77°F)',
    pros: ['Perfect weather for walking', 'Clear skies for photography', 'Comfortable outdoor dining'],
    cons: ['Popular season means higher prices', 'More crowded attractions']
  },

  topAttractions: [
    {
      name: 'Historic City Center',
      description: 'The heart of the city featuring centuries-old architecture, charming squares, and significant cultural landmarks that showcase the region\'s rich heritage.',
      category: 'Historical',
      rating: 4.5,
      estimatedTime: '2-3 hours',
      entryFee: 'Free',
      bestTimeToVisit: 'Morning or evening',
      highlights: ['Ancient architecture', 'Cultural significance', 'Local atmosphere'],
      tips: ['Visit early to avoid crowds', 'Bring comfortable walking shoes']
    },
    {
      name: 'Cultural Museum',
      description: 'Premier museum displaying local art, historical artifacts, and interactive exhibits that tell the story of the city\'s development through the ages.',
      category: 'Cultural',
      rating: 4.3,
      estimatedTime: '1-2 hours',
      entryFee: '$8-12',
      bestTimeToVisit: 'Weekday mornings',
      highlights: ['Local art collection', 'Historical exhibits', 'Interactive displays'],
      tips: ['Check opening hours', 'Allow time for exhibits']
    }
  ],

  scenicViewpoints: [
    {
      name: 'City Skyline View',
      description: 'Breathtaking panoramic view of the entire city skyline and surrounding landscape.',
      location: 'Elevated point in city center',
      bestTimeToVisit: 'Sunset or sunrise',
      howToReach: 'Public transport or taxi',
      highlights: ['Panoramic city views', 'Photo opportunities', 'Peaceful atmosphere']
    },
    {
      name: 'Waterfront Promenade',
      description: 'Scenic walkway along the water offering beautiful views of the harbor and city.',
      location: 'Waterfront area',
      bestTimeToVisit: 'Early morning or evening',
      howToReach: 'Walking distance from city center',
      highlights: ['Water views', 'Fresh air', 'Local activity']
    }
  ],

  localCuisine: [
    { name: 'Traditional Main Dish', description: 'Hearty local specialty with rich flavors and regional spices', price: '$8-15', whereToTry: 'Local restaurants in city center', mustTry: true, type: 'Restaurant' },
    { name: 'Street Food Special', description: 'Popular quick bite packed with authentic local flavors', price: '$3-6', whereToTry: 'Street food markets', mustTry: true, type: 'Street Food' },
    { name: 'Local Dessert', description: 'Traditional sweet treat that represents the local culinary heritage', price: '$4-8', whereToTry: 'Local bakeries and sweet shops', mustTry: false, type: 'Dessert' },
    { name: 'Regional Beverage', description: 'Signature drink that locals enjoy throughout the day', price: '$2-5', whereToTry: 'Local cafes and tea shops', mustTry: false, type: 'Beverage' }
  ],



  attractions: [
    {
      name: 'Historic City Center',
      description: 'The heart of the city featuring centuries-old architecture, charming squares, and significant cultural landmarks that showcase the region\'s rich heritage.',
      category: 'Historical',
      rating: 4.5,
      estimatedTime: '2-3 hours',
      entryFee: 'Free',
      imageUrl: generateImageUrls(cityName, 'gallery')[0]
    },
    {
      name: 'Cultural Museum',
      description: 'Premier museum displaying local art, historical artifacts, and interactive exhibits that tell the story of the city\'s development through the ages.',
      category: 'Cultural',
      rating: 4.3,
      estimatedTime: '1-2 hours',
      entryFee: '$8-12',
      imageUrl: generateImageUrls(cityName, 'gallery')[1]
    }
  ],

  culture: {
    overview: `${cityName} boasts a rich cultural tapestry woven from centuries of diverse influences, traditional celebrations, and artistic expressions that continue to thrive in modern times.`,
    traditions: ['Traditional festivals', 'Local craftsmanship', 'Music and dance', 'Culinary customs'],
    festivals: [
      { name: 'Spring Festival', time: 'March-April', description: 'Colorful celebration marking the season with local music, food, and traditional performances' },
      { name: 'Cultural Heritage Day', time: 'Summer', description: 'Annual event showcasing local traditions, crafts, and historical reenactments' }
    ],
    etiquette: ['Dress modestly when visiting religious sites', 'Greet locals with a friendly smile', 'Ask permission before photographing people']
  },

  transportation: {
    overview: 'The city offers various transportation options including public transit, taxis, and walkable areas for easy navigation.',
    options: [
      {
        type: 'Public Transport',
        description: 'Efficient bus and metro system covering major attractions',
        cost: '$1-3 per ride',
        pros: ['Affordable', 'Frequent service', 'Connects major sites'],
        cons: ['Can be crowded during rush hour', 'Limited late-night service']
      },
      {
        type: 'Taxi/Rideshare',
        description: 'Convenient door-to-door service with local and app-based options',
        cost: '$5-20 per trip',
        pros: ['Direct routes', 'Available 24/7', 'Comfortable'],
        cons: ['More expensive', 'Traffic delays possible']
      }
    ],
    tips: ['Download local transport apps', 'Keep small change for buses', 'Avoid rush hours when possible']
  },

  heroImages: generateImageUrls(cityName, 'hero'),
  imageUrls: generateImageUrls(cityName, 'gallery'),

  culturalHeritage: [
    {
      name: 'Heritage Monument',
      description: 'Iconic landmark representing the city\'s historical significance',
      significance: 'Symbol of local identity and historical importance',
      visitingHours: '9:00 AM - 6:00 PM',
      imageUrl: generateImageUrls(cityName, 'gallery')[2],
      category: 'Historical'
    }
  ],

  popularPlaces: [
    {
      name: 'Old Town District',
      description: 'Charming area with narrow streets, traditional architecture, and local shops',
      category: 'Historical',
      bestTimeToVisit: 'Morning or evening',
      imageUrl: generateImageUrls(cityName, 'gallery')[3],
      activities: ['Walking tours', 'Shopping', 'Photography', 'Dining']
    }
  ],

  locationDetails: {
    coordinates: 'Available upon request',
    timezone: 'Local timezone',
    language: ['Local language', 'English (tourist areas)'],
    currency: 'Local currency',
    population: 'Population data available',
    area: 'City area information',
    elevation: 'Elevation data',
    climate: 'Temperate/Mediterranean/Continental'
  },

  weatherInfo: {
    general: 'Generally pleasant climate with distinct seasons offering different experiences throughout the year',
    seasons: [
      {
        season: 'Spring',
        months: 'March-May',
        temperature: '15-22°C',
        rainfall: 'Moderate',
        humidity: '60-70%',
        description: 'Mild weather perfect for outdoor activities',
        activities: ['Sightseeing', 'Walking tours', 'Outdoor dining']
      },
      {
        season: 'Summer',
        months: 'June-August',
        temperature: '22-30°C',
        rainfall: 'Low',
        humidity: '50-60%',
        description: 'Warm and sunny, ideal for festivals',
        activities: ['Festivals', 'Outdoor markets', 'Evening strolls']
      }
    ],
    bestWeatherMonths: ['April', 'May', 'September', 'October']
  },

  safetyTips: {
    general: ['Stay aware of your surroundings', 'Keep valuables secure', 'Use official transportation'],
    health: ['Drink bottled water if advised', 'Carry basic medications', 'Know nearest hospital location'],
    security: ['Avoid isolated areas at night', 'Keep copies of important documents', 'Stay in tourist-friendly areas'],
    emergency: {
      police: '911 or local emergency number',
      medical: '911 or local medical emergency',
      fire: '911 or local fire department'
    }
  },

  travelTips: {
    planning: ['Book accommodations in advance', 'Check visa requirements', 'Research local customs'],
    packing: ['Comfortable walking shoes', 'Weather-appropriate clothing', 'Portable charger'],
    cultural: ['Learn basic local phrases', 'Respect local traditions', 'Try local food'],
    budget: ['Set daily spending limits', 'Look for free activities', 'Eat where locals eat'],
    photography: ['Ask permission for portraits', 'Respect photography restrictions', 'Capture golden hour shots'],
    safety: ['Stay aware of your surroundings', 'Keep valuables secure', 'Use official transportation'],
    transportation: ['Download local transport apps', 'Keep small change for buses', 'Avoid rush hours when possible']
  },



  nightlife: {
    overview: 'Vibrant evening scene with options ranging from cozy local bars to cultural performances',
    areas: ['City Center', 'Entertainment District', 'Waterfront Area'],
    types: ['Local bars', 'Live music venues', 'Cultural performances', 'Night markets'],
    tips: ['Start early for dinner', 'Check local event listings', 'Respect noise ordinances']
  },

  shopping: {
    overview: 'Diverse shopping opportunities from traditional markets to modern stores',
    areas: ['Main Shopping Street', 'Local Markets', 'Artisan Quarter'],
    specialties: ['Local crafts', 'Traditional textiles', 'Regional food products', 'Handmade items'],
    tips: ['Bargain at markets', 'Check authenticity certificates', 'Keep receipts for customs']
  },

  dayTrips: [
    {
      name: 'Nearby Historic Town',
      distance: '30-50 km',
      description: 'Charming historic town with well-preserved architecture and local attractions',
      duration: 'Full day',
      highlights: ['Historic center', 'Local museum', 'Scenic views', 'Traditional lunch']
    }
  ]
});

// Validate and enhance city info
const validateAndEnhanceCityInfo = (cityInfo: any, cityName: string): CityInfo => {
  const fallback = createFallbackCityData(cityName);

  return {
    name: cityName,
    description: cityInfo.description || fallback.description,
    detailedDescription: cityInfo.detailedDescription || fallback.detailedDescription,
    highlights: cityInfo.highlights || fallback.highlights,
    bestTimeToVisit: cityInfo.bestTimeToVisit || fallback.bestTimeToVisit,
    topAttractions: cityInfo.topAttractions || fallback.topAttractions,
    scenicViewpoints: cityInfo.scenicViewpoints || fallback.scenicViewpoints,
    localCuisine: cityInfo.localCuisine || fallback.localCuisine,
    attractions: cityInfo.attractions || fallback.attractions,
    culture: cityInfo.culture || fallback.culture,
    transportation: cityInfo.transportation || fallback.transportation,
    heroImages: cityInfo.heroImages || fallback.heroImages,
    imageUrls: cityInfo.imageUrls || fallback.imageUrls,
    culturalHeritage: cityInfo.culturalHeritage || fallback.culturalHeritage,
    popularPlaces: cityInfo.popularPlaces || fallback.popularPlaces,
    locationDetails: cityInfo.locationDetails || fallback.locationDetails,
    weatherInfo: cityInfo.weatherInfo || fallback.weatherInfo,
    safetyTips: cityInfo.safetyTips || fallback.safetyTips,
    travelTips: cityInfo.travelTips || fallback.travelTips,
    nightlife: cityInfo.nightlife || fallback.nightlife,
    shopping: cityInfo.shopping || fallback.shopping,
    dayTrips: cityInfo.dayTrips || fallback.dayTrips,
  };
};
