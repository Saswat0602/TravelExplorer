import { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Travel Explorer',
  slug: 'travel-explorer',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/LOGO.jpg',
  userInterfaceStyle: 'automatic',
  splash: {
    image: './assets/images/LOGO.jpg',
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
      foregroundImage: './assets/images/LOGO.jpg',
      backgroundColor: '#ffffff'
    },
    package: 'com.travelexplorer.app'
  },
  web: {
    favicon: './assets/images/LOGO.jpg'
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