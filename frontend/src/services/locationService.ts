import * as Location from 'expo-location';
import { userService } from './userService';
import { useLocationStore } from '../store/locationStore';
import { useAuthStore } from '../store/authStore';

// ============================================================================
// LOCATION SERVICE
// ============================================================================

/**
 * Request location permissions
 */
export const requestLocationPermission = async (): Promise<boolean> => {
    const { setPermissionStatus } = useLocationStore.getState();

    try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        const granted = status === 'granted';
        setPermissionStatus(granted ? 'granted' : 'denied');
        return granted;
    } catch {
        setPermissionStatus('denied');
        return false;
    }
};

/**
 * Check current permission status
 */
export const checkLocationPermission = async (): Promise<boolean> => {
    const { setPermissionStatus } = useLocationStore.getState();

    try {
        const { status } = await Location.getForegroundPermissionsAsync();
        const granted = status === 'granted';
        setPermissionStatus(granted ? 'granted' : 'denied');
        return granted;
    } catch {
        return false;
    }
};

/**
 * Get current device location
 */
export const getCurrentLocation = async (): Promise<{
    latitude: number;
    longitude: number;
} | null> => {
    const { setLoading, setError, setCoordinates } = useLocationStore.getState();

    setLoading(true);
    setError(null);

    try {
        // Check permission first
        const hasPermission = await checkLocationPermission();
        if (!hasPermission) {
            const granted = await requestLocationPermission();
            if (!granted) {
                setError('Location permission denied');
                return null;
            }
        }

        // Get location
        const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
        });

        const coords = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
        };

        setCoordinates(coords);
        return coords;
    } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to get location';
        setError(errorMsg);
        return null;
    } finally {
        setLoading(false);
    }
};

/**
 * Update location on backend if sharing is enabled
 */
export const syncLocationToBackend = async (): Promise<boolean> => {
    const { user } = useAuthStore.getState();
    const { coordinates } = useLocationStore.getState();

    // Check if location sharing is enabled
    if (!user?.settings?.locationSharingEnabled) {
        return false;
    }

    // Check if we have coordinates
    if (!coordinates) {
        return false;
    }

    try {
        await userService.updateLocation({
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
        });
        return true;
    } catch {
        return false;
    }
};

/**
 * Get location and sync to backend (combined operation)
 */
export const updateLocationAndSync = async (): Promise<boolean> => {
    const { user } = useAuthStore.getState();

    // Only proceed if location sharing is enabled
    if (!user?.settings?.locationSharingEnabled) {
        return false;
    }

    const coords = await getCurrentLocation();
    if (!coords) {
        return false;
    }

    return await syncLocationToBackend();
};

/**
 * Reverse geocode coordinates to city name
 */
export const getLocationName = async (
    latitude: number,
    longitude: number
): Promise<string | null> => {
    try {
        const [result] = await Location.reverseGeocodeAsync({
            latitude,
            longitude,
        });

        if (result) {
            // Return city or district or region
            return result.city || result.district || result.region || result.country || null;
        }
        return null;
    } catch {
        return null;
    }
};

// ============================================================================
// EXPORT
// ============================================================================
export const locationService = {
    requestPermission: requestLocationPermission,
    checkPermission: checkLocationPermission,
    getCurrentLocation,
    syncToBackend: syncLocationToBackend,
    updateAndSync: updateLocationAndSync,
    getLocationName,
};

export default locationService;
