import Constants from 'expo-constants';

interface ApiConfig {
  GEODB_API_KEY: string;
  WEATHER_API_KEY: string;
  PERPLEXITY_API_KEY: string;
  OPEN_TRIP_API_KEY: string;
  EVENTBRITE_API_KEY?: string;
  EVENTBRITE_CLIENT_SECRET?: string;
  EVENTBRITE_PRIVATE_TOKEN?: string;
  EVENTBRITE_PUBLIC_TOKEN?: string;
}

class ConfigManager {
  private config: ApiConfig;

  constructor() {
    this.config = {
      GEODB_API_KEY: this.getRequiredEnvVar('GEODB_API_KEY'),
      WEATHER_API_KEY: this.getRequiredEnvVar('WEATHER_API_KEY'),
      PERPLEXITY_API_KEY: this.getRequiredEnvVar('PERPLEXITY_API_KEY'),
      OPEN_TRIP_API_KEY: this.getRequiredEnvVar('OPEN_TRIP_API_KEY'),
      EVENTBRITE_API_KEY: this.getOptionalEnvVar('EVENTBRITE_API_KEY'),
      EVENTBRITE_CLIENT_SECRET: this.getOptionalEnvVar('EVENTBRITE_CLIENT_SECRET'),
      EVENTBRITE_PRIVATE_TOKEN: this.getOptionalEnvVar('EVENTBRITE_PRIVATE_TOKEN'),
      EVENTBRITE_PUBLIC_TOKEN: this.getOptionalEnvVar('EVENTBRITE_PUBLIC_TOKEN'),
    };

    this.validateConfig();
  }

  private getRequiredEnvVar(key: string): string {
    const value = Constants.expoConfig?.extra?.[key] || process.env[key];
    if (!value) {
      throw new Error(`❌ Required environment variable ${key} is not configured. Please add it to your .env file.`);
    }
    return value;
  }

  private getOptionalEnvVar(key: string): string | undefined {
    return Constants.expoConfig?.extra?.[key] || process.env[key];
  }

  private validateConfig(): void {
    const requiredKeys = ['GEODB_API_KEY', 'WEATHER_API_KEY', 'PERPLEXITY_API_KEY', 'OPEN_TRIP_API_KEY'];
    const missingKeys = requiredKeys.filter(key => !this.config[key as keyof ApiConfig]);
    
    if (missingKeys.length > 0) {
      console.error('❌ Missing required API keys:', missingKeys);
      console.error('Please configure the following environment variables:');
      missingKeys.forEach(key => {
        console.error(`  - ${key}`);
      });
    }
  }

  public getApiKey(key: keyof ApiConfig): string {
    const value = this.config[key];
    if (!value) {
      throw new Error(`API key ${key} is not configured`);
    }
    return value;
  }

  public getAllConfig(): ApiConfig {
    return { ...this.config };
  }

  public isConfigured(): boolean {
    const requiredKeys = ['GEODB_API_KEY', 'WEATHER_API_KEY', 'PERPLEXITY_API_KEY', 'OPEN_TRIP_API_KEY'];
    return requiredKeys.every(key => !!this.config[key as keyof ApiConfig]);
  }
}

// Create singleton instance
export const configManager = new ConfigManager();

// Export convenience functions
export const getApiKey = (key: keyof ApiConfig): string => configManager.getApiKey(key);
export const isConfigured = (): boolean => configManager.isConfigured(); 