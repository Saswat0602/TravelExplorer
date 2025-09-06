import { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Travel Explorer',
  slug: 'travel-explorer-app-2025',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/LOGO.jpg',
  userInterfaceStyle: 'automatic',
  splash: {
    image: './assets/images/LOGO.jpg',
    resizeMode: 'contain',
    backgroundColor: '#ffffff'
  },
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.travelexplorer.app'
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/images/LOGO.jpg',
      backgroundColor: '#ffffff'
    },
    package: 'com.travelexplorer.app'
  },
  web: {
    favicon: './assets/images/LOGO.jpg'
  },
  extra: {
    eas: {
      projectId: "0811715a-4f3e-4d87-91f1-ecad75c0810c" // 👈 add this manually
    },
    GEODB_API_KEY: process.env.GEODB_API_KEY,
    WEATHER_API_KEY: process.env.WEATHER_API_KEY,
    FOURSQUARE_API_KEY: process.env.FOURSQUARE_API_KEY,
    PERPLEXITY_API_KEY: process.env.PERPLEXITY_API_KEY,
    GOOGLE_API_KEY: process.env.GOOGLE_API_KEY,
    UNPLASH_ACCESS_KEY: process.env.UNPLASH_ACCESS_KEY,
    UNPLASH_SECRET_KEY: process.env.UNPLASH_SECRET_KEY,
    UNPLASH_APP_ID: process.env.UNPLASH_APP_ID,
    OPEN_TRIP_API_KEY: process.env.OPEN_TRIP_API_KEY,
    EVENTBRITE_API_KEY: process.env.EVENTBRITE_API_KEY,
    EVENTBRITE_CLIENT_SECRET: process.env.EVENTBRITE_CLIENT_SECRET,
    EVENTBRITE_PRIVATE_TOKEN: process.env.EVENTBRITE_PRIVATE_TOKEN,
    EVENTBRITE_PUBLIC_TOKEN: process.env.EVENTBRITE_PUBLIC_TOKEN,
  },
  plugins: ['expo-router']
});
