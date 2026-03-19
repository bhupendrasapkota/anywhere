import { useEffect } from 'react';
import { create } from 'zustand';
import { WEATHER_API_KEY, WEATHER_API_URL } from '../constants/config';
import { useLocationStore } from './locationStore';
import { locationService } from '../services/locationService';

// ============================================================================
// WEATHER STORE - Global weather state with location
// ============================================================================

export interface WeatherState {
    // Weather data
    temp: number;
    tempFormatted: string;
    condition: string;
    icon: string;
    description: string;
    city: string;

    // State
    isLoading: boolean;
    error: string | null;
    lastUpdated: number | null;

    // Actions
    fetchWeather: () => Promise<void>;
    clearError: () => void;
}

// Map OpenWeatherMap conditions to Ionicons
const mapWeatherIcon = (condition: string): string => {
    const conditionMap: Record<string, string> = {
        Clear: 'sunny',
        Clouds: 'cloudy',
        Rain: 'rainy',
        Drizzle: 'rainy',
        Thunderstorm: 'thunderstorm',
        Snow: 'snow',
        Mist: 'cloudy',
        Fog: 'cloudy',
        Haze: 'partly-sunny',
    };
    return conditionMap[condition] || 'partly-sunny';
};

export const useWeatherStore = create<WeatherState>((set, get) => ({
    // Initial state
    temp: 0,
    tempFormatted: '--°',
    condition: '',
    icon: 'partly-sunny',
    description: '',
    city: '',
    isLoading: false,
    error: null,
    lastUpdated: null,

    // Fetch weather action - now uses shared locationStore
    fetchWeather: async () => {
        const state = get();

        // Skip if already loading
        if (state.isLoading) return;

        // Skip if fetched within last 10 minutes
        const now = Date.now();
        if (state.lastUpdated && now - state.lastUpdated < 10 * 60 * 1000) {
            return;
        }

        set({ isLoading: true, error: null });

        try {
            // Get coordinates from shared locationStore
            let { coordinates } = useLocationStore.getState();

            // If no coordinates, fetch location using shared service
            if (!coordinates) {
                const coords = await locationService.getCurrentLocation();
                if (!coords) {
                    set({
                        isLoading: false,
                        error: 'Location not available',
                        tempFormatted: '--°',
                    });
                    return;
                }
                coordinates = coords;
            }

            const { latitude, longitude } = coordinates;

            // Check if API key is configured
            if (!WEATHER_API_KEY || WEATHER_API_KEY === 'YOUR_API_KEY') {
                // Use mock data if no API key
                set({
                    temp: 25,
                    tempFormatted: '25°',
                    condition: 'Clear',
                    icon: 'sunny',
                    description: 'Clear sky',
                    city: 'Your City',
                    isLoading: false,
                    error: null,
                    lastUpdated: now,
                });
                return;
            }

            // Fetch weather from API
            const response = await fetch(
                `${WEATHER_API_URL}?lat=${latitude}&lon=${longitude}&appid=${WEATHER_API_KEY}&units=metric`
            );

            if (!response.ok) {
                throw new Error('Weather API error');
            }

            const data = await response.json();

            set({
                temp: Math.round(data.main.temp),
                tempFormatted: `${Math.round(data.main.temp)}°`,
                condition: data.weather[0].main,
                icon: mapWeatherIcon(data.weather[0].main),
                description: data.weather[0].description,
                city: data.name,
                isLoading: false,
                error: null,
                lastUpdated: now,
            });
        } catch (error: unknown) {
            const errorMsg = error instanceof Error ? error.message : 'Failed to fetch weather';
            set({
                isLoading: false,
                error: errorMsg,
                tempFormatted: '--°',
            });
        }
    },

    clearError: () => set({ error: null }),
}));

// Hook to auto-fetch weather on first use
export const useWeather = () => {
    const weather = useWeatherStore();
    const fetchWeather = useWeatherStore((state) => state.fetchWeather);

    // Fetch on first access using useEffect
    useEffect(() => {
        if (!weather.lastUpdated && !weather.isLoading) {
            fetchWeather();
        }
    }, [weather.lastUpdated, weather.isLoading, fetchWeather]);

    return weather;
};

export default useWeatherStore;
