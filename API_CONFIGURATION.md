# 🔑 API Configuration Guide

## Required Environment Variables

Create a `.env` file in your project root with the following variables:

```bash
# Required API Keys
GEODB_API_KEY=your_rapidapi_geodb_key_here
WEATHER_API_KEY=your_weatherapi_key_here
PERPLEXITY_API_KEY=your_perplexity_api_key_here
OPEN_TRIP_API_KEY=your_opentripmap_api_key_here

# Optional API Keys (for future features)
EVENTBRITE_API_KEY=your_eventbrite_api_key_here
EVENTBRITE_CLIENT_SECRET=your_eventbrite_client_secret_here
EVENTBRITE_PRIVATE_TOKEN=your_eventbrite_private_token_here
EVENTBRITE_PUBLIC_TOKEN=your_eventbrite_public_token_here
```

## How to Get API Keys

### 1. GEODB_API_KEY (Required)
- **Service**: RapidAPI GeoDB Cities
- **URL**: https://rapidapi.com/wirefreetech/api/geodb-cities/
- **Usage**: City search and geocoding
- **Cost**: Free tier available

### 2. WEATHER_API_KEY (Required)
- **Service**: WeatherAPI.com
- **URL**: https://www.weatherapi.com/
- **Usage**: Current weather and forecasts
- **Cost**: Free tier available (1M calls/month)

### 3. PERPLEXITY_API_KEY (Required)
- **Service**: Perplexity AI
- **URL**: https://www.perplexity.ai/
- **Usage**: AI-powered travel recommendations
- **Cost**: Free tier available

### 4. OPEN_TRIP_API_KEY (Required)
- **Service**: OpenTripMap
- **URL**: https://opentripmap.io/
- **Usage**: Places and attractions data
- **Cost**: Free tier available

### 5. EVENTBRITE_API_KEY (Optional)
- **Service**: Eventbrite
- **URL**: https://www.eventbrite.com/platform/api-keys
- **Usage**: Local events and activities
- **Cost**: Free tier available

## Security Best Practices

1. **Never commit API keys to version control**
   - Add `.env` to your `.gitignore` file
   - Use `.env.example` for documentation

2. **Use environment variables**
   - Keys are loaded from environment variables
   - No hardcoded keys in source code

3. **Rotate keys regularly**
   - Change API keys periodically
   - Monitor usage for unusual activity

4. **Use least privilege**
   - Only request necessary permissions
   - Limit API key scope when possible

## Troubleshooting

### "API key is not configured" Error
1. Check that your `.env` file exists in the project root
2. Verify all required API keys are set
3. Restart your development server after adding keys

### "API key is invalid" Error
1. Verify the API key is correct
2. Check if the key has expired
3. Ensure you have sufficient credits/quota

### "Rate limit exceeded" Error
1. Check your API usage limits
2. Implement caching to reduce API calls
3. Consider upgrading your API plan

## Development vs Production

### Development
- Use free tier API keys
- Store keys in local `.env` file
- Enable detailed error logging

### Production
- Use paid API plans for higher limits
- Store keys in secure environment variables
- Implement proper error handling and fallbacks
- Monitor API usage and costs

## Cost Optimization

1. **Implement caching**
   - Cache API responses locally
   - Reduce redundant API calls

2. **Use free tiers wisely**
   - Monitor usage limits
   - Implement rate limiting

3. **Optimize API calls**
   - Batch requests when possible
   - Use pagination for large datasets

4. **Consider alternatives**
   - Use free APIs when possible
   - Implement offline functionality 