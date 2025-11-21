# Environment Setup Guide

This guide will help you set up the environment variables required to run the SkyCast Weather Dashboard.

## Prerequisites

Before you begin, ensure you have the following:
- Node.js (v18 or higher) installed
- An OpenWeatherMap API key

## Getting an OpenWeatherMap API Key

1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Navigate to your API keys section
4. Generate a new API key
5. Copy the API key (you'll need it in the next step)

## Setting Up Environment Variables

### For Development

1. Create a `.env` file in the root directory (`skycast/`)
2. Add the following content to the `.env` file:

```env
VITE_OPENWEATHER_API_KEY=your_actual_api_key_here
```

Replace `your_actual_api_key_here` with your actual OpenWeatherMap API key.

### For Production

1. Create a `.env.production` file in the root directory
2. Add your production API key:

```env
VITE_OPENWEATHER_API_KEY=your_production_api_key_here
```

## Important Notes

⚠️ **Security Warning:**
- Never commit your `.env` file to version control
- The `.env` file is already included in `.gitignore`
- Keep your API key private and secure

## Testing Your Setup

1. Run the development server:
```bash
npm run dev
```

2. Navigate to `http://localhost:5173` (or the URL shown in your terminal)
3. The app should load and request location permissions
4. Once granted, you should see weather data for your location

## Troubleshooting

### API Key Not Working

If you see error messages about API authentication:
- Verify that your API key is correct
- Check that you've copied the entire key without extra spaces
- Ensure the API key is active in your OpenWeatherMap account
- Wait a few minutes after generating a new key before using it

### Environment Variables Not Loading

If your environment variables aren't being picked up:
- Make sure the `.env` file is in the root directory (`skycast/`)
- Restart the development server after creating/modifying the `.env` file
- Check that variable names start with `VITE_` (this is required for Vite)
- Clear your browser cache if needed

## Rate Limits

OpenWeatherMap free tier includes:
- 1,000 API calls per day
- 60 calls per minute

If you exceed these limits, you may need to:
- Upgrade to a paid plan
- Implement rate limiting on your end
- Use caching (the app already includes caching via React Query)

## Support

If you continue to experience issues:
1. Check the [OpenWeatherMap documentation](https://openweathermap.org/api)
2. Review the [Vite environment variables documentation](https://vitejs.dev/guide/env-and-mode.html)
3. Open an issue in the repository
