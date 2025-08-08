# 🌍 Travel Explorer App - Complete Technical Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Quick Start](#quick-start)
3. [API Configuration](#api-configuration)
4. [Tech Stack & Dependencies](#tech-stack--dependencies)
5. [Architecture & State Management](#architecture--state-management)
6. [Color Scheme & Design System](#color-scheme--design-system)
7. [App Flow & Screen Structure](#app-flow--screen-structure)
8. [Database Schema](#database-schema)
9. [API Integration](#api-integration)
10. [Implementation Plan](#implementation-plan)

---

## 🌟 Project Overview

**Travel Explorer** is a comprehensive travel planning mobile application built with Expo (React Native) that provides users with city exploration, weather information, place recommendations, and personal trip planning capabilities.

### Key Features:
- 📱 Modern onboarding with full-screen carousel
- 🔍 Smart city search with autocomplete
- 🌤️ Real-time weather information
- 📍 Popular places discovery
- 💝 Personal wishlist management
- 🗺️ Interactive maps
- 👤 Personalized user experience
- 🌙 Dark/Light mode support

### Recent Improvements:
- 🔒 **Enhanced Security**: Secure API key management with environment variables
- 🗄️ **Robust Database**: Connection pooling with retry mechanisms and error recovery
- 🛡️ **Type Safety**: Full TypeScript support for Redux state management
- 🧹 **Memory Management**: Proper cleanup of async operations and subscriptions
- ⚡ **Performance Optimized**: LRU caching, bundle optimization, image optimization, and list virtualization

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator or Android Emulator

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd TravelExplorer

# Install dependencies
npm install

# Configure API keys (see API Configuration section below)
cp API_CONFIGURATION.md .env
# Edit .env with your API keys

# Start the development server
npm start
```

### Running the App
```bash
# For iOS
npm run ios

# For Android
npm run android

# For web
npm run web
```

---

## 🔑 API Configuration

**⚠️ Important**: Before running the app, you must configure your API keys.

1. **Copy the configuration template**:
   ```bash
   cp API_CONFIGURATION.md .env
   ```

2. **Get your API keys** (see [API_CONFIGURATION.md](./API_CONFIGURATION.md) for detailed instructions):
   - GEODB_API_KEY (RapidAPI GeoDB)
   - WEATHER_API_KEY (WeatherAPI.com)
   - PERPLEXITY_API_KEY (Perplexity AI)
   - OPEN_TRIP_API_KEY (OpenTripMap)

3. **Add your keys to the .env file**:
   ```bash
   GEODB_API_KEY=your_key_here
   WEATHER_API_KEY=your_key_here
   PERPLEXITY_API_KEY=your_key_here
   OPEN_TRIP_API_KEY=your_key_here
   ```

4. **Restart the development server** after adding the keys.

For detailed API configuration instructions, see [API_CONFIGURATION.md](./API_CONFIGURATION.md).

---

## 🛠️ Tech Stack & Dependencies

### Core Framework:
```bash
# Essential Expo packages
expo install expo-router expo-sqlite expo-location expo-image-picker
expo install expo-status-bar expo-splash-screen expo-font

# UI & Navigation
npm install @react-navigation/native @react-navigation/stack
npm install @react-navigation/bottom-tabs @react-navigation/drawer
npm install react-native-screens react-native-safe-area-context

# State Management
npm install @reduxjs/toolkit react-redux redux-persist

# UI Components & Animation
npm install react-native-paper react-native-vector-icons
npm install react-native-reanimated react-native-gesture-handler
npm install react-native-super-grid react-native-snap-carousel
npm install lottie-react-native

# Maps & Location
npm install react-native-maps react-native-maps-directions

# Utilities
npm install axios moment react-native-async-storage
npm install react-native-uuid react-native-share
```

### Recommended Additional Packages:
```bash
# Enhanced UI
npm install react-native-linear-gradient
npm install react-native-blur-background
npm install react-native-skeleton-placeholder

# Forms & Validation
npm install react-hook-form yup

# Image Handling
npm install react-native-fast-image

# Haptic Feedback
npm install expo-haptics
```

---

## 🏗️ Architecture & State Management

### Folder Structure:
```
src/
├── components/           # Reusable UI components
│   ├── common/          # Generic components
│   ├── cards/           # Card components
│   └── forms/           # Form components
├── screens/             # Screen components
├── navigation/          # Navigation configuration
├── store/              # Redux store & slices
├── services/           # API services
├── utils/              # Helper functions
├── constants/          # App constants
├── hooks/              # Custom hooks
├── database/           # SQLite database
└── assets/             # Images, fonts, etc.
```

### Redux Store Structure:
```javascript
// store/index.js
const store = configureStore({
  reducer: {
    auth: authSlice,
    user: userSlice,
    cities: citiesSlice,
    weather: weatherSlice,
    places: placesSlice,
    wishlist: wishlistSlice,
    trips: tripsSlice,
    ui: uiSlice,
  },
});
```

---

## 🎨 Color Scheme & Design System

### Light Mode Palette:
```javascript
export const lightTheme = {
  primary: '#2563EB',      // Vibrant Blue
  secondary: '#7C3AED',    // Purple
  accent: '#F59E0B',       // Amber
  background: '#FFFFFF',   // Pure White
  surface: '#F8FAFC',      // Light Gray
  card: '#FFFFFF',         // White
  text: '#1F2937',         // Dark Gray
  textSecondary: '#6B7280', // Medium Gray
  border: '#E5E7EB',       // Light Border
  success: '#10B981',      // Green
  warning: '#F59E0B',      // Orange
  error: '#EF4444',        // Red
  overlay: 'rgba(0,0,0,0.5)',
};
```

### Dark Mode Palette:
```javascript
export const darkTheme = {
  primary: '#3B82F6',      // Bright Blue
  secondary: '#8B5CF6',    // Light Purple
  accent: '#FBBF24',       // Golden
  background: '#0F172A',   // Deep Dark
  surface: '#1E293B',      // Dark Surface
  card: '#334155',         // Dark Card
  text: '#F8FAFC',         // Light Text
  textSecondary: '#94A3B8', // Light Gray
  border: '#475569',       // Dark Border
  success: '#34D399',      // Bright Green
  warning: '#FBBF24',      // Golden
  error: '#F87171',        // Light Red
  overlay: 'rgba(0,0,0,0.7)',
};
```

### Typography System:
```javascript
export const typography = {
  h1: { fontSize: 32, fontWeight: 'bold', lineHeight: 40 },
  h2: { fontSize: 28, fontWeight: 'bold', lineHeight: 36 },
  h3: { fontSize: 24, fontWeight: '600', lineHeight: 32 },
  h4: { fontSize: 20, fontWeight: '600', lineHeight: 28 },
  body1: { fontSize: 16, fontWeight: '400', lineHeight: 24 },
  body2: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
  button: { fontSize: 16, fontWeight: '600', lineHeight: 24 },
};
```

---

## 📱 App Flow & Screen Structure

### 1. Onboarding Flow

#### **OnboardingScreen** (`/onboarding`)
**Purpose**: First-time user experience with 4 full-screen carousels

**Data Required**:
- Carousel content (title, description, animation/image)
- User's first-time flag

**Operations**:
- Display welcome carousels
- Navigate to name input
- Set onboarding completion flag

**Carousel Content**:
1. **Welcome**: "Discover Amazing Places Around The World"
2. **Explore**: "Find Hidden Gems and Popular Attractions"
3. **Plan**: "Create Your Perfect Travel Itinerary"
4. **Save**: "Save Your Favorite Places to Wishlist"

#### **UserNameInputScreen** (`/setup-profile`)
**Purpose**: Collect user's name for personalization

**Data Required**:
- User input (name)

**Operations**:
- Validate name input
- Save to SQLite and Redux
- Navigate to main app

### 2. Main Application Flow

#### **HomeScreen** (`/home`)
**Purpose**: Main dashboard with personalized greeting and quick actions

**Data Required**:
- User name
- Weather for current location
- Recent searches
- Trending destinations
- Quick stats (wishlist count, trips count)

**Operations**:
- Display personalized greeting
- Show current weather
- Navigate to search
- Show recent activities

**UI Components**:
- Greeting header with user name
- Weather widget
- Quick action buttons
- Recent searches carousel
- Trending destinations grid

#### **SearchScreen** (`/search`)
**Purpose**: Smart city search with autocomplete

**Data Required**:
- Search query
- City suggestions from GeoDB API
- Search history

**Operations**:
- Real-time city search
- Display autocomplete results
- Save search history
- Navigate to city details

#### **CityDetailsScreen** (`/city/:cityId`)
**Purpose**: Comprehensive city information

**Data Required**:
- City information (name, country, coordinates)
- Current weather data
- Popular places
- Photos
- User's saved status

**Operations**:
- Fetch and display weather
- Load popular places
- Add/remove from wishlist
- Share city information
- Navigate to places or map

**UI Sections**:
- Hero image with city name
- Weather card
- Quick stats
- Popular places grid
- Action buttons (Save, Share, Plan Trip)

#### **PlacesScreen** (`/city/:cityId/places`)
**Purpose**: Detailed places listing for a city

**Data Required**:
- Places from Foursquare API
- Categories (restaurants, attractions, hotels)
- User's saved places

**Operations**:
- Filter places by category
- Add/remove from wishlist
- View place details
- Get directions

#### **PlaceDetailsScreen** (`/place/:placeId`)
**Purpose**: Individual place information

**Data Required**:
- Place details (name, address, rating, photos)
- Reviews
- Opening hours
- Contact information

**Operations**:
- Display comprehensive place info
- Add to wishlist/trip
- Get directions
- Call/visit website

#### **MapScreen** (`/map`)
**Purpose**: Interactive map view

**Data Required**:
- User location
- Searched cities
- Saved places
- Trip locations

**Operations**:
- Display interactive map
- Show markers for places
- Get directions
- Search on map

### 3. User Content Management

#### **WishlistScreen** (`/wishlist`)
**Purpose**: User's saved places and cities

**Data Required**:
- Saved cities
- Saved places
- Categories/tags

**Operations**:
- View saved items
- Remove from wishlist
- Create trip from wishlist
- Filter and search

#### **TripsScreen** (`/trips`)
**Purpose**: User's planned trips

**Data Required**:
- Trip list
- Trip details (dates, places, notes)
- Trip status

**Operations**:
- Create new trip
- Edit existing trips
- View trip details
- Delete trips

#### **TripDetailsScreen** (`/trip/:tripId`)
**Purpose**: Individual trip planning

**Data Required**:
- Trip information
- Planned places
- Dates and itinerary
- Notes and budget

**Operations**:
- Edit trip details
- Add/remove places
- Reorder itinerary
- Add notes
- Share trip

#### **CreateTripScreen** (`/create-trip`)
**Purpose**: Trip creation wizard

**Data Required**:
- Trip name and dates
- Destination city
- Selected places
- Budget and notes

**Operations**:
- Multi-step trip creation
- Select destinations and places
- Set dates and budget
- Save trip

### 4. User Profile & Settings

#### **ProfileScreen** (`/profile`)
**Purpose**: User profile and app settings

**Data Required**:
- User information
- App preferences
- Statistics

**Operations**:
- Edit profile
- Change theme
- View statistics
- App settings

#### **SettingsScreen** (`/settings`)
**Purpose**: App configuration

**Data Required**:
- Theme preference
- Notification settings
- Location permissions
- Data preferences

**Operations**:
- Toggle dark/light mode
- Manage notifications
- Clear cache
- Export data

---

## 🗄️ Database Schema (SQLite)

### Tables Structure:

```sql
-- Users table
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Cities table
CREATE TABLE cities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  city_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  population INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Places table
CREATE TABLE places (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  place_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT,
  address TEXT,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  rating REAL,
  city_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (city_id) REFERENCES cities (city_id)
);

-- Wishlist table
CREATE TABLE wishlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  item_type TEXT NOT NULL, -- 'city' or 'place'
  item_id TEXT NOT NULL,   -- city_id or place_id
  added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

-- Trips table
CREATE TABLE trips (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  start_date DATE,
  end_date DATE,
  budget REAL,
  status TEXT DEFAULT 'planning', -- planning, confirmed, completed
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

-- Trip places junction table
CREATE TABLE trip_places (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  trip_id INTEGER NOT NULL,
  place_id TEXT NOT NULL,
  day_number INTEGER,
  order_index INTEGER,
  notes TEXT,
  visit_duration INTEGER, -- in minutes
  FOREIGN KEY (trip_id) REFERENCES trips (id),
  FOREIGN KEY (place_id) REFERENCES places (place_id)
);

-- Search history table
CREATE TABLE search_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  query TEXT NOT NULL,
  result_city_id TEXT,
  searched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);

-- App settings table
CREATE TABLE app_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  theme TEXT DEFAULT 'light', -- light, dark, system
  notifications_enabled BOOLEAN DEFAULT 1,
  location_enabled BOOLEAN DEFAULT 1,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (id)
);
```

---

## 🔌 API Integration

### Service Layer Structure:

```javascript
// services/cityService.js
export const cityService = {
  searchCities: async (query) => {
    const response = await axios.get(
      'https://wft-geo-db.p.rapidapi.com/v1/geo/cities',
      {
        params: { namePrefix: query, limit: 10 },
        headers: {
          'X-RapidAPI-Key': GEODB_API_KEY,
          'X-RapidAPI-Host': 'wft-geo-db.p.rapidapi.com'
        }
      }
    );
    return response.data.data;
  },
  
  getCityDetails: async (cityId) => {
    const response = await axios.get(
      `https://wft-geo-db.p.rapidapi.com/v1/geo/cities/${cityId}`,
      {
        headers: {
          'X-RapidAPI-Key': GEODB_API_KEY,
          'X-RapidAPI-Host': 'wft-geo-db.p.rapidapi.com'
        }
      }
    );
    return response.data.data;
  }
};

// services/weatherService.js
export const weatherService = {
  getCurrentWeather: async (lat, lon) => {
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather`,
      {
        params: {
          lat,
          lon,
          units: 'metric',
          appid: OPENWEATHER_API_KEY
        }
      }
    );
    return response.data;
  }
};

// services/placesService.js
export const placesService = {
  searchPlaces: async (lat, lon, category = '') => {
    const response = await axios.get(
      'https://api.foursquare.com/v3/places/search',
      {
        params: {
          ll: `${lat},${lon}`,
          limit: 20,
          categories: category
        },
        headers: {
          Authorization: `Bearer ${FOURSQUARE_API_KEY}`
        }
      }
    );
    return response.data.results;
  }
};
```

---

## 🔑 API Configuration

### Required API Keys

To use all features of the Travel Explorer app, you need to configure the following API keys:

#### 1. RapidAPI GeoDB (for city search)
- **Service**: [GeoDB Cities API](https://rapidapi.com/wirefreethought/api/geodb-cities)
- **Usage**: City search and location data
- **Free Tier**: 10,000 requests/month

#### 2. Weather API (for weather information)
- **Service**: [OpenWeatherMap API](https://openweathermap.org/api)
- **Usage**: Current weather and forecasts
- **Free Tier**: 1,000 calls/day

#### 3. Foursquare API (for places)
- **Service**: [Foursquare Places API](https://developer.foursquare.com/)
- **Usage**: Place recommendations and details
- **Free Tier**: 950 requests/day

### Setup Instructions

1. **Create Environment File**
   Create a `.env` file in your project root:
   ```bash
   # RapidAPI GeoDB API Key
   GEODB_API_KEY=your_rapidapi_key_here
   
   # Weather API Key
   WEATHER_API_KEY=your_openweathermap_key_here
   
   # Foursquare API Key
   FOURSQUARE_API_KEY=your_foursquare_key_here
   ```

2. **Get API Keys**
   - **RapidAPI**: Sign up at [rapidapi.com](https://rapidapi.com), subscribe to GeoDB Cities API
   - **OpenWeatherMap**: Sign up at [openweathermap.org](https://openweathermap.org/api)
   - **Foursquare**: Sign up at [developer.foursquare.com](https://developer.foursquare.com/)

3. **Restart Development Server**
   After adding the `.env` file, restart your Expo development server:
   ```bash
   npx expo start --clear
   ```

### Troubleshooting

If you encounter a **403 Forbidden** error:
1. Check that your API key is correctly set in the `.env` file
2. Verify the API key is valid and not expired
3. Check if you've exceeded the free tier limits
4. Ensure the API key is being loaded correctly in `app.config.ts`

### Error Messages

The app now provides specific error messages for common issues:
- **"API key is invalid or expired"**: Check your API key configuration
- **"Rate limit exceeded"**: Wait and try again later
- **"No response from server"**: Check your internet connection

---

## 📋 Implementation Plan

### Phase 1: Core Setup (Week 1-2)
1. **Project Initialization**
   - Set up Expo project with TypeScript
   - Install and configure dependencies
   - Set up folder structure
   - Configure navigation

2. **Design System**
   - Implement theme provider
   - Create color schemes
   - Set up typography system
   - Create basic UI components

3. **State Management**
   - Configure Redux Toolkit
   - Set up persistence
   - Create initial slices

### Phase 2: Onboarding & Authentication (Week 2-3)
1. **Onboarding Flow**
   - Create carousel screens
   - Implement smooth transitions
   - Add animations

2. **Database Setup**
   - Initialize SQLite
   - Create tables
   - Set up database helpers

3. **User Setup**
   - Name input screen
   - Profile creation
   - Settings initialization

### Phase 3: Core Features (Week 3-5)
1. **Home Screen**
   - Dashboard layout
   - Weather integration
   - Quick actions

2. **Search Functionality**
   - City search with autocomplete
   - Search history
   - Results display

3. **City Details**
   - Weather information
   - Places integration
   - Save functionality

### Phase 4: Places & Maps (Week 5-6)
1. **Places Screen**
   - Category filtering
   - List/grid views
   - Place details

2. **Map Integration**
   - Interactive maps
   - Markers and pins
   - Directions

### Phase 5: User Content (Week 6-7)
1. **Wishlist Management**
   - Add/remove functionality
   - Categorization
   - Search and filter

2. **Trip Planning**
   - Trip creation wizard
   - Itinerary management
   - Notes and budget

### Phase 6: Polish & Optimization (Week 7-8)
1. **UI/UX Refinement**
   - Animations and transitions
   - Loading states
   - Error handling

2. **Performance Optimization**
   - Image optimization
   - API caching
   - Database optimization

3. **Testing & Bug Fixes**
   - Component testing
   - Integration testing
   - Bug fixes and refinements

---

## 🚀 Getting Started

### Environment Setup:
```bash
# Clone and install
npx create-expo-app TravelExplorer --template typescript
cd TravelExplorer
npm install

# Install dependencies (from the list above)
# Configure API keys in .env file
# Run the project
npx expo start
```

### Environment Variables:
```env
GEODB_API_KEY=your_rapidapi_key
OPENWEATHER_API_KEY=your_openweather_key
FOURSQUARE_API_KEY=your_foursquare_key
```

This comprehensive plan provides a solid foundation for building a modern, professional travel planning application with all the requested features. The modular architecture ensures scalability and maintainability while the detailed implementation plan guides the development process step by step.
