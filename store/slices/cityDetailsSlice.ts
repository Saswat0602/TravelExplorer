import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { City, cityService } from '../../services/cityService';
import { imageService } from '../../services/imageService';
import { CityInfo, perplexityService } from '../../services/perplexityService';
import { endTimer, startTimer } from '../../utils/performanceMonitor';

interface CityDetailsState {
  currentCity: CityInfo | null;
  basicCityInfo: City | null;
  loading: boolean;
  error: string | null;
  imageLoading: boolean;
}

const initialState: CityDetailsState = {
  currentCity: null,
  basicCityInfo: null,
  loading: false,
  error: null,
  imageLoading: false,
};

export const fetchCityDetails = createAsyncThunk(
  'cityDetails/fetchCityDetails',
  async (cityId: string) => {
    startTimer('Total City Details Fetch');
    
    try {
      // First get basic city info
      startTimer('Basic City Info');
      const basicInfo = await cityService.getCityDetails(cityId);
      endTimer('Basic City Info');
      
      // Get images and AI info in parallel for faster loading
      const [images, aiInfo] = await Promise.allSettled([
        imageService.getCityImages(basicInfo.name, basicInfo.country),
        perplexityService.getCityInfo(basicInfo.name, basicInfo.country)
      ]);
      
      // Handle images result
      let finalImages;
      if (images.status === 'fulfilled') {
        finalImages = images.value;
        endTimer('Images Fetch', true);
      } else {
        console.warn('Image fetch failed, using fallback:', images.reason);
        finalImages = {
          heroImages: [],
          galleryImages: [],
          placeImages: {}
        };
        endTimer('Images Fetch', false, images.reason?.message);
      }
      
      // Handle AI info result
      let finalAiInfo;
      if (aiInfo.status === 'fulfilled') {
        finalAiInfo = aiInfo.value;
        endTimer('AI City Info', true);
      } else {
        console.warn('AI info fetch failed, using fallback:', aiInfo.reason);
        // Create basic fallback AI info
        finalAiInfo = {
          name: basicInfo.name,
          description: `Discover ${basicInfo.name}, a fascinating destination.`,
          detailedDescription: `${basicInfo.name} offers visitors a unique blend of culture, history, and modern attractions.`,
          highlights: ['Cultural landmarks', 'Local cuisine', 'Historical sites', 'Scenic views'],
          bestTimeToVisit: {
            season: 'Spring/Fall',
            months: 'March-May, September-November',
            description: 'Pleasant weather with comfortable temperatures',
            temperature: '18-25°C',
            pros: ['Good weather', 'Fewer crowds'],
            cons: ['Higher prices', 'More tourists']
          },
          localCuisine: [],
          attractions: [],
          culture: {
            overview: 'Rich cultural heritage with diverse influences.',
            traditions: ['Local customs', 'Traditional festivals'],
            festivals: [],
            etiquette: ['Respect local customs', 'Dress appropriately']
          },
          transportation: {
            overview: 'Various transportation options available.',
            options: [],
            tips: []
          },
          heroImages: [],
          imageUrls: [],
          culturalHeritage: [],
          popularPlaces: [],
          locationDetails: {
            coordinates: `${basicInfo.latitude},${basicInfo.longitude}`,
            timezone: 'Local timezone',
            language: ['Local language'],
            currency: 'Local currency',
            population: basicInfo.population?.toString() || 'Unknown',
            area: 'Unknown',
            elevation: 'Unknown',
            climate: 'Temperate'
          },
          weatherInfo: {
            general: 'Generally pleasant climate.',
            seasons: [],
            bestWeatherMonths: ['Spring', 'Fall']
          },
          safetyTips: {
            general: ['Stay aware of surroundings'],
            health: ['Carry basic medications'],
            security: ['Keep valuables secure'],
            emergency: {
              police: '911',
              medical: '911',
              fire: '911'
            }
          },
          travelTips: {
            planning: ['Book in advance'],
            packing: ['Pack appropriately'],
            cultural: ['Respect local customs'],
            budget: ['Plan your budget'],
            photography: ['Ask permission']
          },
          budgetInfo: {
            dailyBudget: {
              budget: '$50-150',
              backpacker: '$30-50',
              midRange: '$80-120',
              luxury: '$200+'
            },
            accommodation: {
              hostel: '$15-30',
              hotel: '$50-100',
              luxury: '$150+',
              alternatives: []
            },
            food: {
              streetFood: '$3-8',
              restaurant: '$15-25',
              fineDining: '$40+',
              tips: []
            },
            transportation: {
              local: '$5-15',
              longDistance: '$20-50',
              tips: []
            },
            activities: {
              free: [],
              paid: [],
              averageCost: '$10-25'
            }
          },
          nightlife: {
            overview: 'Vibrant evening scene.',
            areas: [],
            types: [],
            tips: []
          },
          shopping: {
            overview: 'Diverse shopping opportunities.',
            areas: [],
            specialties: [],
            tips: []
          },
          dayTrips: []
        };
        endTimer('AI City Info', false, aiInfo.reason?.message);
      }
      
      // Merge images with AI info
      const enhancedAiInfo = {
        ...finalAiInfo,
        heroImages: finalImages.heroImages,
        imageUrls: finalImages.galleryImages,
        // Update attraction images if available
        attractions: finalAiInfo.attractions?.map((attraction: any) => ({
          ...attraction,
          imageUrl: finalImages.placeImages[attraction.name]?.[0] || attraction.imageUrl
        })),
        // Update cuisine images if available
        localCuisine: finalAiInfo.localCuisine?.map((cuisine: any) => ({
          ...cuisine,
          imageUrl: finalImages.placeImages[cuisine.name]?.[0] || cuisine.imageUrl
        }))
      };
      
      endTimer('Total City Details Fetch', true);
      
      return {
        basicInfo,
        aiInfo: enhancedAiInfo
      };
      
    } catch (error: any) {
      endTimer('Total City Details Fetch', false, error.message);
      throw error;
    }
  }
);

const cityDetailsSlice = createSlice({
  name: 'cityDetails',
  initialState,
  reducers: {
    clearCityDetails: (state) => {
      state.currentCity = null;
      state.basicCityInfo = null;
      state.error = null;
    },
    setImageLoading: (state, action: PayloadAction<boolean>) => {
      state.imageLoading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCityDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCityDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.basicCityInfo = action.payload.basicInfo;
        state.currentCity = action.payload.aiInfo;
        state.error = null;
      })
      .addCase(fetchCityDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch city details';
      });
  },
});

export const { clearCityDetails, setImageLoading } = cityDetailsSlice.actions;
export default cityDetailsSlice.reducer; 