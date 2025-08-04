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
    FOURSQUARE_API_KEY: process.env.FOURSQUARE_API_KEY,
    PERPLEXITY_API_KEY: process.env.PERPLEXITY_API_KEY,
  },
  plugins: [
    'expo-router'
  ]
}); 