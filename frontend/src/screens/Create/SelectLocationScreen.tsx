import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { HomeStackParamList } from '../../types';
import { useTheme } from '../../theme';
import { useLocation } from '../../hooks';
import { useToast } from '../../store';
import { HeaderWithAction, LoadingSpinner } from '../../components';
import { MAP_LATITUDE_DELTA } from '../../constants';

// ============================================================================
// TYPES
// ============================================================================
type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'SelectLocation'>;
type ScreenRouteProp = RouteProp<HomeStackParamList, 'SelectLocation'>;

const LONGITUDE_DELTA = MAP_LATITUDE_DELTA * 0.8;

// ============================================================================
// COMPONENT
// ============================================================================
export const SelectLocationScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<ScreenRouteProp>();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const { coordinates, locationName, isLoading: locationLoading } = useLocation();
    const mapRef = useRef<MapView>(null);

    // Initial location from route params or current location
    const initialLat = route.params?.latitude ?? coordinates?.latitude ?? 0;
    const initialLng = route.params?.longitude ?? coordinates?.longitude ?? 0;
    const initialAddress = route.params?.address ?? locationName ?? '';

    // =========================================================================
    // STATE
    // =========================================================================
    const [selectedLocation, setSelectedLocation] = useState({
        latitude: initialLat,
        longitude: initialLng,
    });
    const [address, setAddress] = useState(initialAddress);
    const [searchQuery, setSearchQuery] = useState('');
    const [isMapReady, setIsMapReady] = useState(false);

    // Update when coordinates load
    useEffect(() => {
        if (!route.params?.latitude && coordinates?.latitude) {
            setSelectedLocation({
                latitude: coordinates.latitude,
                longitude: coordinates.longitude,
            });
        }
    }, [coordinates, route.params?.latitude]);

    useEffect(() => {
        if (!route.params?.address && locationName) {
            setAddress(locationName);
        }
    }, [locationName, route.params?.address]);

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleMapPress = useCallback((event: { nativeEvent: { coordinate: { latitude: number; longitude: number } } }) => {
        const { latitude, longitude } = event.nativeEvent.coordinate;
        setSelectedLocation({ latitude, longitude });
        setAddress('Selected Location'); // TODO: Reverse geocode
    }, []);

    const handleMarkerDrag = useCallback((event: { nativeEvent: { coordinate: { latitude: number; longitude: number } } }) => {
        const { latitude, longitude } = event.nativeEvent.coordinate;
        setSelectedLocation({ latitude, longitude });
        setAddress('Selected Location'); // TODO: Reverse geocode
    }, []);

    const handleUseCurrentLocation = useCallback(() => {
        if (coordinates) {
            setSelectedLocation({
                latitude: coordinates.latitude,
                longitude: coordinates.longitude,
            });
            setAddress(locationName ?? 'Current Location');
            mapRef.current?.animateToRegion({
                latitude: coordinates.latitude,
                longitude: coordinates.longitude,
                latitudeDelta: MAP_LATITUDE_DELTA,
                longitudeDelta: LONGITUDE_DELTA,
            });
        } else {
            toast.error('Could not get your current location');
        }
    }, [coordinates, locationName, toast]);

    const handleConfirm = useCallback(() => {
        if (!selectedLocation.latitude || !selectedLocation.longitude) {
            toast.error('Please select a location');
            return;
        }

        // Navigate back with selected location params
        // The parent screen should read these via route.params on focus
        navigation.navigate('CreatePost', {
            postType: 'event', // Default, will be overridden
            selectedLocation: {
                latitude: selectedLocation.latitude,
                longitude: selectedLocation.longitude,
                address: address,
            },
        } as any);
    }, [selectedLocation, address, navigation, toast]);

    const handleSearch = useCallback(() => {
        if (!searchQuery.trim()) return;
        toast.info('Address search coming soon');
    }, [searchQuery, toast]);

    // =========================================================================
    // RENDER
    // =========================================================================
    if (!selectedLocation.latitude && locationLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <LoadingSpinner size="lg" />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                    Getting your location...
                </Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <HeaderWithAction
                title="Select Location"
                closeIcon="back"
                onClose={() => navigation.goBack()}
                actionText="Confirm"
                onAction={handleConfirm}
                isDisabled={!selectedLocation.latitude}
            />

            {/* Search Bar */}
            <View style={[styles.searchContainer, { backgroundColor: colors.surface }]}>
                <Ionicons name="search" size={20} color={colors.textTertiary} />
                <TextInput
                    style={[styles.searchInput, { color: colors.text }]}
                    placeholder="Search for a place..."
                    placeholderTextColor={colors.textTertiary}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onSubmitEditing={handleSearch}
                    returnKeyType="search"
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <Ionicons name="close-circle" size={20} color={colors.textTertiary} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Map */}
            <View style={styles.mapContainer}>
                <MapView
                    ref={mapRef}
                    style={styles.map}
                    provider={PROVIDER_GOOGLE}
                    initialRegion={{
                        latitude: selectedLocation.latitude || 27.7172,
                        longitude: selectedLocation.longitude || 85.324,
                        latitudeDelta: MAP_LATITUDE_DELTA,
                        longitudeDelta: LONGITUDE_DELTA,
                    }}
                    onPress={handleMapPress}
                    onMapReady={() => setIsMapReady(true)}
                    showsUserLocation
                    showsMyLocationButton={false}
                >
                    {selectedLocation.latitude !== 0 && (
                        <Marker
                            coordinate={selectedLocation}
                            draggable
                            onDragEnd={handleMarkerDrag}
                        >
                            <View style={styles.markerContainer}>
                                <View style={[styles.marker, { backgroundColor: colors.primary }]}>
                                    <Ionicons name="location" size={20} color="#fff" />
                                </View>
                                <View style={[styles.markerShadow, { backgroundColor: colors.primary }]} />
                            </View>
                        </Marker>
                    )}
                </MapView>

                {/* Current Location Button */}
                <TouchableOpacity
                    style={[styles.currentLocationButton, { backgroundColor: colors.card }]}
                    onPress={handleUseCurrentLocation}
                >
                    <Ionicons name="locate" size={22} color={colors.primary} />
                </TouchableOpacity>
            </View>

            {/* Selected Location Info */}
            <View style={[styles.locationInfo, { backgroundColor: colors.surface, paddingBottom: insets.bottom }]}>
                <View style={styles.locationIconContainer}>
                    <Ionicons name="location" size={24} color={colors.primary} />
                </View>
                <View style={styles.locationDetails}>
                    <Text style={[styles.locationLabel, { color: colors.textSecondary }]}>
                        Selected Location
                    </Text>
                    <Text style={[styles.locationAddress, { color: colors.text }]} numberOfLines={2}>
                        {address || 'Tap on the map to select a location'}
                    </Text>
                </View>
            </View>
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
    loadingText: { fontSize: 14 },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        margin: 16,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        gap: 10,
    },
    searchInput: { flex: 1, fontSize: 15, paddingVertical: 0 },
    mapContainer: { flex: 1, position: 'relative' },
    map: { flex: 1 },
    currentLocationButton: {
        position: 'absolute',
        right: 16,
        bottom: 16,
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    markerContainer: { alignItems: 'center' },
    marker: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    markerShadow: { width: 8, height: 8, borderRadius: 4, marginTop: -4, opacity: 0.3 },
    locationInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 10,
        gap: 12,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: 'rgba(0,0,0,0.1)',
    },
    locationIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    locationDetails: { flex: 1 },
    locationLabel: { fontSize: 11, marginBottom: 1 },
    locationAddress: { fontSize: 14, fontWeight: '500' },
});

export default SelectLocationScreen;
