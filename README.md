# 🌍 Travel Explorer App - Technical Documentation

## 🌟 Overview

Travel Explorer is a mobile application built using **Expo (React Native)** that enables users to explore cities around the world. It offers:

* City search with autocomplete
* Current weather details
* Popular places (restaurants, attractions)
* Map previews

All data is fetched from **third-party APIs**. No backend is required.

---

## 📊 System Architecture

```plaintext
+--------------------------+
|        Expo App         |
|  (React Native Frontend)|
+-----------+--------------+
            |
            v
+--------------------------+
|  External APIs (HTTPS)  |
| - GeoDB Cities API      |
| - OpenWeatherMap API    |
| - Foursquare Places API |
+--------------------------+
```

---

## 📦 Packages & Libraries

### Core:

* `axios` - API requests
* `react-navigation` - navigation system
* `react-native-dotenv` - manage API keys

### UI:

* `react-native-paper` - prebuilt components
* `react-native-vector-icons` - icons

### Maps & Location:

* `expo-location` - get user's current location
* `react-native-maps` - display maps

### Carousel & Others:

* `react-native-snap-carousel` - image carousels
* `@react-navigation/stack` - stack navigation
* `expo-constants` - for environment variables (fallback)

---

## 📂 Folder Structure

```
travel-explorer/
│
├── api/               # API clients
│   ├── geoDb.js
│   ├── weather.js
│   └── places.js
│
├── components/        # UI components
│   ├── SearchBar.js
│   ├── WeatherCard.js
│   ├── Carousel.js
│   └── MapViewCard.js
│
├── screens/           # Screens
│   ├── HomeScreen.js
│   ├── CityDetailScreen.js
│   └── ExploreScreen.js
│
├── assets/
├── App.js
└── .env
```

---

## 🖌️ Screens

### 1. HomeScreen

* City search input (GeoDB autocomplete)
* Suggested cities

### 2. CityDetailScreen

* Weather widget (OpenWeatherMap)
* Image carousel of places (Foursquare)
* Map preview of locations
* Tab-style layout:

  * Overview
  * Restaurants
  * Landmarks

### 3. ExploreScreen

* Random destinations
* Trending cities
* Local explore based on user location

---

## 🕹️ API Usage

### 🏙️ GeoDB Cities API (via RapidAPI)

* **Purpose**: Autocomplete & city info
* **Endpoint**: `https://wft-geo-db.p.rapidapi.com/v1/geo/cities`
* **Auth**: `X-RapidAPI-Key`

```js
export const searchCities = async (query) => {
  const res = await axios.get(`https://wft-geo-db.p.rapidapi.com/v1/geo/cities`, {
    params: { namePrefix: query },
    headers: {
      'X-RapidAPI-Key': GEODB_API_KEY,
      'X-RapidAPI-Host': 'wft-geo-db.p.rapidapi.com'
    }
  });
  return res.data.data;
};
```

### ☀️ OpenWeatherMap API

* **Purpose**: Current weather info
* **Endpoint**: `https://api.openweathermap.org/data/2.5/weather`
* **Auth**: `appid=<your_key>`

```js
export const getWeather = async (lat, lon) => {
  const res = await axios.get(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`
  );
  return res.data;
};
```

### 🏠 Foursquare Places API

* **Purpose**: Fetch popular places
* **Endpoint**: `https://api.foursquare.com/v3/places/search`
* **Auth**: `Authorization: Bearer <token>`

```js
export const getPlaces = async (lat, lon) => {
  const res = await axios.get(`https://api.foursquare.com/v3/places/search`, {
    params: { ll: `${lat},${lon}`, limit: 10 },
    headers: {
      Authorization: `Bearer ${FOURSQUARE_API_KEY}`
    }
  });
  return res.data.results;
};
```

---

## 🚀 Launch Plan

### Step 1: Setup

* Create app: `npx create-expo-app travel-explorer`
* Install packages
* Configure `.env`

### Step 2: Build UI Screens

* HomeScreen with search
* City detail layout
* Explore tab with random/trending places

### Step 3: Integrate APIs

* Search & autocomplete
* Weather widget
* Places + map integration

### Step 4: Polish UI/UX

* Animations (Fade-in, transitions)
* Carousel experience
* Light/Dark Mode

### Step 5: Test & Build

```bash
npx expo start         # dev
npx expo build:android # prod build
```

---

## 🔐 API Key Management

Use `.env` to store keys:

```
GEODB_API_KEY=...
OPENWEATHER_API_KEY=...
FOURSQUARE_API_KEY=...
```

Access via `@env`:

```js
import { GEODB_API_KEY, OPENWEATHER_API_KEY, FOURSQUARE_API_KEY } from '@env';
```

---

## 🎉 Optional Features

* Save favorite cities (AsyncStorage)
* Local weather notifications
* User location-based recommendations
* Support for multiple languages

---

Let me know if you want the UI mockups or ready-to-run code templates next!
