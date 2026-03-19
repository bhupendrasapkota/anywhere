import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_DISCOVERY_RADIUS_METERS } from '../constants';

// ============================================================================
// LOCATION STORE
// ============================================================================

interface Coordinates {
    latitude: number;
    longitude: number;
}

interface LocationState {
    // State
    coordinates: Coordinates | null;
    isLoading: boolean;
    error: string | null;
    lastUpdated: number | null;
    permissionStatus: 'granted' | 'denied' | 'undetermined';
    discoveryRadius: number;

    // Actions
    setCoordinates: (coords: Coordinates) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    setPermissionStatus: (status: 'granted' | 'denied' | 'undetermined') => void;
    setDiscoveryRadius: (radius: number) => void;
    clearLocation: () => void;

    // Getters
    hasLocation: () => boolean;
    getDistanceFrom: (lat: number, lon: number) => number | null;
}

// Haversine formula for distance calculation
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371000; // Earth's radius in meters
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

export const useLocationStore = create<LocationState>()(
    persist(
        (set, get) => ({
            // Initial state
            coordinates: null,
            isLoading: false,
            error: null,
            lastUpdated: null,
            permissionStatus: 'undetermined',
            discoveryRadius: DEFAULT_DISCOVERY_RADIUS_METERS,

            // Actions
            setCoordinates: (coordinates) =>
                set({
                    coordinates,
                    lastUpdated: Date.now(),
                    error: null,
                }),

            setLoading: (isLoading) => set({ isLoading }),

            setError: (error) => set({ error, isLoading: false }),

            setPermissionStatus: (permissionStatus) => set({ permissionStatus }),

            setDiscoveryRadius: (discoveryRadius) => set({ discoveryRadius }),

            clearLocation: () =>
                set({
                    coordinates: null,
                    lastUpdated: null,
                    error: null,
                }),

            // Getters
            hasLocation: () => get().coordinates !== null,

            getDistanceFrom: (lat, lon) => {
                const coords = get().coordinates;
                if (!coords) return null;
                return calculateDistance(coords.latitude, coords.longitude, lat, lon);
            },
        }),
        {
            name: '@funcircle/location',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                discoveryRadius: state.discoveryRadius,
                permissionStatus: state.permissionStatus,
            }),
        }
    )
);
