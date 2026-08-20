import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export interface WeatherData {
  city: string;
  country?: string;
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  condition: string;
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  isOutdoorFriendly: boolean;
  source: 'openweathermap' | 'open-meteo' | 'fallback';
}

interface CacheEntry {
  data: WeatherData;
  expiresAt: number;
}

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);
  private readonly apiKey: string;
  private readonly cache = new Map<string, CacheEntry>();
  private readonly CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes cache

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('OPENWEATHER_API_KEY') || '';
    if (!this.apiKey) {
      this.logger.warn('OPENWEATHER_API_KEY not configured. Using Open-Meteo / Fallback weather provider.');
    }
  }

  async getWeatherForLocation(location: string): Promise<WeatherData | null> {
    if (!location || !location.trim()) {
      return null;
    }

    const normalizedCity = location.trim().toLowerCase();
    const now = Date.now();

    // Check cache
    const cached = this.cache.get(normalizedCity);
    if (cached && cached.expiresAt > now) {
      return cached.data;
    }

    let weatherData: WeatherData | null = null;

    // 1. Try OpenWeatherMap if API key is present
    if (this.apiKey) {
      try {
        const response = await axios.get(
          `https://api.openweathermap.org/data/2.5/weather`,
          {
            params: {
              q: location.trim(),
              units: 'metric',
              appid: this.apiKey,
            },
            timeout: 5000,
          },
        );

        const data = response.data;
        const condition = data.weather?.[0]?.main || 'Clear';
        const isOutdoor = !['Rain', 'Thunderstorm', 'Snow', 'Drizzle', 'Tornado'].includes(condition);

        weatherData = {
          city: data.name || location.trim(),
          country: data.sys?.country,
          temperature: Math.round(data.main?.temp ?? 20),
          feelsLike: Math.round(data.main?.feels_like ?? 20),
          tempMin: Math.round(data.main?.temp_min ?? 18),
          tempMax: Math.round(data.main?.temp_max ?? 24),
          condition,
          description: data.weather?.[0]?.description || 'clear sky',
          icon: data.weather?.[0]?.icon ? `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png` : '☀️',
          humidity: data.main?.humidity ?? 50,
          windSpeed: Math.round(data.wind?.speed ?? 5),
          isOutdoorFriendly: isOutdoor,
          source: 'openweathermap',
        };
      } catch (error: any) {
        this.logger.warn(`OpenWeatherMap lookup failed for "${location}": ${error.message}. Trying fallback.`);
      }
    }

    // 2. Try Open-Meteo (Free Geocoding + Weather API, zero API key required)
    if (!weatherData) {
      try {
        weatherData = await this.fetchFromOpenMeteo(location.trim());
      } catch (error: any) {
        this.logger.warn(`Open-Meteo lookup failed for "${location}": ${error.message}.`);
      }
    }

    // 3. Fallback to deterministic simulated weather
    if (!weatherData) {
      weatherData = this.generateFallbackWeather(location.trim());
    }

    // Store in cache
    this.cache.set(normalizedCity, {
      data: weatherData,
      expiresAt: now + this.CACHE_TTL_MS,
    });

    return weatherData;
  }

  private async fetchFromOpenMeteo(city: string): Promise<WeatherData | null> {
    const geoRes = await axios.get(`https://geocoding-api.open-meteo.com/v1/search`, {
      params: { name: city, count: 1, language: 'en', format: 'json' },
      timeout: 5000,
    });

    const result = geoRes.data?.results?.[0];
    if (!result) return null;

    const { latitude, longitude, name, country } = result;

    const weatherRes = await axios.get(`https://api.open-meteo.com/v1/forecast`, {
      params: {
        latitude,
        longitude,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
      },
      timeout: 5000,
    });

    const current = weatherRes.data?.current;
    if (!current) return null;

    const weatherCode = current.weather_code ?? 0;
    const { condition, description, icon } = this.interpretWmoCode(weatherCode);
    const isOutdoor = !['Rain', 'Thunderstorm', 'Snow', 'Drizzle'].includes(condition);

    return {
      city: name,
      country,
      temperature: Math.round(current.temperature_2m ?? 22),
      feelsLike: Math.round(current.apparent_temperature ?? 22),
      tempMin: Math.round((current.temperature_2m ?? 22) - 3),
      tempMax: Math.round((current.temperature_2m ?? 22) + 4),
      condition,
      description,
      icon,
      humidity: Math.round(current.relative_humidity_2m ?? 55),
      windSpeed: Math.round(current.wind_speed_10m ?? 8),
      isOutdoorFriendly: isOutdoor,
      source: 'open-meteo',
    };
  }

  private interpretWmoCode(code: number): { condition: string; description: string; icon: string } {
    if (code === 0) return { condition: 'Clear', description: 'Clear sky', icon: 'https://openweathermap.org/img/wn/01d@2x.png' };
    if (code <= 3) return { condition: 'Clouds', description: 'Partly cloudy', icon: 'https://openweathermap.org/img/wn/03d@2x.png' };
    if (code <= 48) return { condition: 'Fog', description: 'Foggy', icon: 'https://openweathermap.org/img/wn/50d@2x.png' };
    if (code <= 57) return { condition: 'Drizzle', description: 'Light drizzle', icon: 'https://openweathermap.org/img/wn/09d@2x.png' };
    if (code <= 67) return { condition: 'Rain', description: 'Rain showers', icon: 'https://openweathermap.org/img/wn/10d@2x.png' };
    if (code <= 77) return { condition: 'Snow', description: 'Snowfall', icon: 'https://openweathermap.org/img/wn/13d@2x.png' };
    if (code <= 82) return { condition: 'Rain', description: 'Heavy rain', icon: 'https://openweathermap.org/img/wn/10d@2x.png' };
    if (code <= 99) return { condition: 'Thunderstorm', description: 'Thunderstorm', icon: 'https://openweathermap.org/img/wn/11d@2x.png' };
    return { condition: 'Clear', description: 'Sunny', icon: 'https://openweathermap.org/img/wn/01d@2x.png' };
  }

  private generateFallbackWeather(city: string): WeatherData {
    // Generate deterministic values based on city string hash
    const hash = city.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const temp = 18 + (hash % 14); // 18 to 31 °C
    const conditions = ['Clear', 'Clouds', 'Sunny', 'Partly Cloudy'];
    const condition = conditions[hash % conditions.length];

    return {
      city,
      temperature: temp,
      feelsLike: temp + 1,
      tempMin: temp - 3,
      tempMax: temp + 4,
      condition,
      description: `${condition.toLowerCase()} with gentle breeze`,
      icon: 'https://openweathermap.org/img/wn/02d@2x.png',
      humidity: 45 + (hash % 30),
      windSpeed: 6 + (hash % 12),
      isOutdoorFriendly: true,
      source: 'fallback',
    };
  }
}
