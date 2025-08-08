import { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Travel Explorer',
  slug: 'travel-explorer',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff'
  },
  assetBundlePatterns: [
    '**/*'
  ],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.travelexplorer.app'
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#ffffff'
    },
    package: 'com.travelexplorer.app'
  },
  web: {
    favicon: './assets/favicon.png'
  },
  extra: {
    GEODB_API_KEY: process.env.GEODB_API_KEY,
    WEATHER_API_KEY: process.env.WEATHER_API_KEY,
    PERPLEXITY_API_KEY: process.env.PERPLEXITY_API_KEY,
    OPEN_TRIP_API_KEY: process.env.OPEN_TRIP_API_KEY,
    EVENTBRITE_API_KEY: process.env.EVENTBRITE_API_KEY,
    EVENTBRITE_CLIENT_SECRET: process.env.EVENTBRITE_CLIENT_SECRET,
    EVENTBRITE_PRIVATE_TOKEN: process.env.EVENTBRITE_PRIVATE_TOKEN,
    EVENTBRITE_PUBLIC_TOKEN: process.env.EVENTBRITE_PUBLIC_TOKEN,
  },
  plugins: [
    'expo-router'
  ]
}); 