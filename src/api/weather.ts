import { API_CONFIG } from "./config";
import type {
  WeatherData,
  ForecastData,
  GeocodingResponse,
  Coordinates,
  UVIndexResponse,
} from "./types";
import { db, auth } from "../firebase";
import { collection, addDoc, Timestamp } from "firebase/firestore";

class WeatherAPI {
  private createUrl(endpoint: string, params: Record<string, string | number>) {
    const searchParams = new URLSearchParams({
      appid: API_CONFIG.API_KEY,
      ...params,
    });
    return `${endpoint}?${searchParams.toString()}`;
  }

  private logAPICall(endpoint: string, statusCode: number, responseTime: number, error?: string) {
    // Fire and forget - don't block API calls with logging
    const user = auth.currentUser;
    
    addDoc(collection(db, 'apiLogs'), {
      endpoint,
      method: 'GET',
      statusCode,
      responseTime,
      timestamp: Timestamp.now(),
      userId: user?.uid || 'anonymous',
      userEmail: user?.email || null,
      error: error || null,
    }).catch(err => {
      console.error('Failed to log API call:', err);
    });
  }

  private async fetchData<T>(url: string, endpoint: string): Promise<T> {
    const startTime = Date.now();
    
    try {
      const response = await fetch(url);
      const responseTime = Date.now() - startTime;

      if (!response.ok) {
        this.logAPICall(endpoint, response.status, responseTime, response.statusText);
        throw new Error(`Weather API Error: ${response.statusText}`);
      }

      const data = await response.json();
      this.logAPICall(endpoint, response.status, responseTime);
      
      return data;
    } catch (error: any) {
      const responseTime = Date.now() - startTime;
      this.logAPICall(endpoint, 500, responseTime, error.message);
      throw error;
    }
  }

  async getCurrentWeather({ lat, lon }: Coordinates): Promise<WeatherData> {
    const url = this.createUrl(`${API_CONFIG.BASE_URL}/weather`, {
      lat: lat.toString(),
      lon: lon.toString(),
      units: "metric",
    });
    
    return this.fetchData<WeatherData>(url, '/weather');
  }

  async getForecast({ lat, lon }: Coordinates): Promise<ForecastData> {
    const url = this.createUrl(`${API_CONFIG.BASE_URL}/forecast`, {
      lat: lat.toString(),
      lon: lon.toString(),
      units: "metric",
    });
    return this.fetchData<ForecastData>(url, '/forecast');
  }

  async reverseGeocode({
    lat,
    lon,
  }: Coordinates): Promise<GeocodingResponse[]> {
    const url = this.createUrl(`${API_CONFIG.GEO}/reverse`, {
      lat: lat.toString(),
      lon: lon.toString(),
      limit: "1",
    });
    return this.fetchData<GeocodingResponse[]>(url, '/geo/reverse');
  }

  async searchLocations(query: string): Promise<GeocodingResponse[]> {
    const url = this.createUrl(`${API_CONFIG.GEO}/direct`, {
      q: query,
      limit: "5",
    });
    return this.fetchData<GeocodingResponse[]>(url, '/geo/direct');
  }

  async getUVIndex({ lat, lon }: Coordinates): Promise<number | null> {
    try {
      const url = `https://currentuvindex.com/api/v1/uvi?latitude=${lat}&longitude=${lon}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        console.error(`UV Index API Error: ${response.statusText}`);
        return null;
      }

      const data: UVIndexResponse = await response.json();
      
      if (data.ok && data.now) {
        return data.now.uvi;
      }
      
      return null;
    } catch (error) {
      console.error("Error fetching UV Index:", error);
      return null;
    }
  }
}

export const weatherAPI = new WeatherAPI();