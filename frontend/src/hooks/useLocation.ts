import { useEffect, useState, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useLocationStore } from '../store/locationStore';
import { useAuthStore } from '../store/authStore';
import { locationService } from '../services/locationService';

// ============================================================================
// USE LOCATION HOOK
// ============================================================================

interface UseLocationResult {
    coordinates: { latitude: number; longitude: number } | null;
    locationName: string | null;
    isLoading: boolean;
    error: string | null;
    permissionStatus: 'granted' | 'denied' | 'undetermined';
    refresh: () => Promise<void>;
}

/**
 * Hook to manage location state and updates
 * Automatically syncs location when app becomes active
 */
export const useLocation = (): UseLocationResult => {
    const { coordinates, isLoading, error, permissionStatus } = useLocationStore();
    const { user } = useAuthStore();
    const [locationName, setLocationName] = useState<string | null>(null);

    // Fetch location name when coordinates change
    useEffect(() => {
        const fetchLocationName = async () => {
            if (coordinates) {
                const name = await locationService.getLocationName(
                    coordinates.latitude,
                    coordinates.longitude
                );
                setLocationName(name);
            } else {
                setLocationName(null);
            }
        };

        fetchLocationName();
    }, [coordinates?.latitude, coordinates?.longitude]);

    // Update location when app becomes active (if sharing is enabled)
    useEffect(() => {
        const handleAppStateChange = (nextAppState: AppStateStatus) => {
            if (
                nextAppState === 'active' &&
                user?.settings?.locationSharingEnabled
            ) {
                locationService.updateAndSync();
            }
        };

        const subscription = AppState.addEventListener('change', handleAppStateChange);

        return () => {
            subscription.remove();
        };
    }, [user?.settings?.locationSharingEnabled]);

    // Initial location fetch on mount if sharing is enabled
    useEffect(() => {
        if (user?.settings?.locationSharingEnabled && !coordinates) {
            locationService.updateAndSync();
        }
    }, [user?.settings?.locationSharingEnabled]);

    // Manual refresh
    const refresh = useCallback(async () => {
        await locationService.updateAndSync();
    }, []);

    return {
        coordinates,
        locationName,
        isLoading,
        error,
        permissionStatus,
        refresh,
    };
};

export default useLocation;
