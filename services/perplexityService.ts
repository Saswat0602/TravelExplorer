import axios from 'axios';
import Constants from 'expo-constants';

const PERPLEXITY_API_KEY = Constants.expoConfig?.extra?.PERPLEXITY_API_KEY || process.env.PERPLEXITY_API_KEY;

export interface CityInfo {
  name: string;
  description: string;
  highlights: string[];
  bestTimeToVisit: string;
  localCuisine: string[];
  attractions: string[];
  culture: string;
  transportation: string;
  imageUrls: string[];
  culturalHeritage: string[];
  popularPlaces: string[];
  locationDetails: {
    coordinates: string;
    timezone: string;
    language: string;
    currency: string;
  };
  weatherInfo: string;
  safetyTips: string[];
}

export const perplexityService = {
  testAPI: async (): Promise<boolean> => {
    try {
      if (!PERPLEXITY_API_KEY) {
        console.error('PERPLEXITY_API_KEY not found');
        return false;
      }

      const messagesArr = [
        {
          role: 'user',
          content: 'Hello, test message'
        }
      ];

      const response = await axios.post(
        'https://api.perplexity.ai/chat/completions',
        {
          search_mode: 'web',
          reasoning_effort: 'medium',
          temperature: 0.2,
          top_p: 0.9,
          return_images: false,
          return_related_questions: false,
          top_k: 0,
          stream: false,
          presence_penalty: 0,
          frequency_penalty: 0,
          web_search_options: {
            search_context_size: 'low',
          },
          model: 'sonar-pro',
          messages: messagesArr,
        },
        {
          headers: {
            'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('API test successful:', response.status);
      console.log('API test response:', response.data);
      return true;
    } catch (error: any) {
      console.error('API test failed:', error.response?.data || error.message);
      return false;
    }
  },
  getCityInfo: async (cityName: string, country?: string): Promise<CityInfo> => {
    try {
      if (!PERPLEXITY_API_KEY) {
        throw new Error('PERPLEXITY_API_KEY is not configured. Please add your Perplexity API key to the .env file.');
      }

      const location = country ? `${cityName}, ${country}` : cityName;
      
      const prompt = `Provide information about ${location} as a travel destination. Include:

1. A brief overview/description (2-3 sentences)
2. Top 5 highlights or must-see attractions
3. Best time to visit
4. Local cuisine specialties (top 5 dishes)
5. Cultural highlights
6. Transportation options
7. Top tourist attractions (5-7 places)
8. Cultural heritage sites (3-5 items)
9. Popular places (3-5 locations)
10. Location details: timezone, language, currency
11. Weather information
12. Safety tips (3 tips)
13. 3-5 image URLs of the city

Format as JSON with keys: description, highlights, bestTimeToVisit, localCuisine, attractions, culture, transportation, culturalHeritage, popularPlaces, locationDetails, weatherInfo, safetyTips, imageUrls`;

      const messagesArr = [
        {
          role: 'user',
          content: prompt
        }
      ];

      const response = await axios.post(
        'https://api.perplexity.ai/chat/completions',
        {
          search_mode: 'web',
          reasoning_effort: 'medium',
          temperature: 0.2,
          top_p: 0.9,
          return_images: false,
          return_related_questions: false,
          top_k: 0,
          stream: false,
          presence_penalty: 0,
          frequency_penalty: 0,
          web_search_options: {
            search_context_size: 'low',
          },
          model: 'sonar-pro',
          messages: messagesArr,
        },
        {
          headers: {
            'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('Perplexity API response status:', response.status);
      console.log('Perplexity API response data:', response.data);

      const content = response.data.choices[0].message.content;
      
      // Try to parse JSON from the response
      let cityInfo: any;
      try {
        // Extract JSON from the response (in case there's extra text)
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          cityInfo = JSON.parse(jsonMatch[0]);
        } else {
          cityInfo = JSON.parse(content);
        }
      } catch (parseError) {
        console.error('JSON parsing error:', parseError);
        console.log('Raw content:', content);
        // If JSON parsing fails, create a structured response from the text
        cityInfo = {
          description: content,
          highlights: ['Information available', 'Explore the city', 'Local attractions'],
          bestTimeToVisit: 'Year-round',
          localCuisine: ['Local specialties', 'Traditional dishes'],
          attractions: ['City center', 'Historical sites'],
          culture: 'Rich cultural heritage',
          transportation: 'Various options available',
          culturalHeritage: ['Historical sites', 'Cultural landmarks'],
          popularPlaces: ['City center', 'Shopping districts'],
          locationDetails: {
            coordinates: 'Available',
            timezone: 'Local timezone',
            language: 'Local language',
            currency: 'Local currency'
          },
          weatherInfo: 'Varies by season',
          safetyTips: ['Stay in tourist areas', 'Be aware of surroundings'],
          imageUrls: []
        };
      }
      
      return {
        name: cityName,
        description: cityInfo.description || `Discover the amazing city of ${cityName}`,
        highlights: cityInfo.highlights || [],
        bestTimeToVisit: cityInfo.bestTimeToVisit || 'Year-round',
        localCuisine: cityInfo.localCuisine || [],
        attractions: cityInfo.attractions || [],
        culture: cityInfo.culture || 'Rich cultural heritage',
        transportation: cityInfo.transportation || 'Various transportation options available',
        culturalHeritage: cityInfo.culturalHeritage || [],
        popularPlaces: cityInfo.popularPlaces || [],
        locationDetails: cityInfo.locationDetails || {
          coordinates: 'Available',
          timezone: 'Local timezone',
          language: 'Local language',
          currency: 'Local currency'
        },
        weatherInfo: cityInfo.weatherInfo || 'Varies by season',
        safetyTips: cityInfo.safetyTips || [],
        imageUrls: cityInfo.imageUrls || []
      };
    } catch (error: any) {
      console.error('Error getting city info from Perplexity:', error);
      
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
      }
      
      // Return fallback data with multiple default images
      const fallbackImageUrls = [
        'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&h=600&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=800&h=600&fit=crop&crop=center',
        'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=800&h=600&fit=crop&crop=center'
      ];
      
      return {
        name: cityName,
        description: `Discover the amazing city of ${cityName} with its rich history and vibrant culture.`,
        highlights: ['Historical landmarks', 'Local markets', 'Cultural sites', 'Scenic views', 'Local cuisine'],
        bestTimeToVisit: 'Spring and Fall',
        localCuisine: ['Traditional dishes', 'Local specialties', 'Street food', 'Regional cuisine'],
        attractions: ['City center', 'Historical monuments', 'Museums', 'Parks', 'Shopping districts'],
        culture: 'Rich cultural heritage with diverse traditions',
        transportation: 'Public transport, taxis, and walking tours available',
        culturalHeritage: ['Historical monuments', 'Cultural sites', 'Traditional architecture', 'Heritage buildings'],
        popularPlaces: ['City center', 'Shopping districts', 'Entertainment areas', 'Local markets'],
        locationDetails: {
          coordinates: 'Available on request',
          timezone: 'Local timezone',
          language: 'Local language',
          currency: 'Local currency'
        },
        weatherInfo: 'Varies by season with moderate climate',
        safetyTips: ['Stay in tourist areas', 'Be aware of surroundings', 'Keep valuables secure'],
        imageUrls: fallbackImageUrls
      };
    }
  },


}; 