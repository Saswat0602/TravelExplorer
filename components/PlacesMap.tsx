import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useTheme } from '../hooks/useThemeColor';

const { width, height } = Dimensions.get('window');

interface Place {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    category?: string;
    rating?: number;
    address?: string;
    imageUrl?: string;
    isFavorite?: boolean;
}

interface PlacesMapProps {
    places: Place[];
    initialRegion?: {
        latitude: number;
        longitude: number;
        latitudeDelta: number;
        longitudeDelta: number;
    };
    onPlacePress?: (place: Place) => void;
    onRegionChange?: (region: any) => void;
    showUserLocation?: boolean;
    height?: number;
    showControls?: boolean;
    selectedPlaceId?: string;
    showCityMarker?: boolean;
    cityName?: string;
}

export const PlacesMap: React.FC<PlacesMapProps> = ({
    places,
    initialRegion,
    onPlacePress,
    onRegionChange,
    showUserLocation = true,
    height: mapHeight = height * 0.4,
    showControls = true,
    selectedPlaceId,
    showCityMarker = true,
    cityName,
}) => {
    const theme = useTheme();
    const mapRef = useRef<MapView>(null);
    const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
    const [mapType, setMapType] = useState<'standard' | 'satellite' | 'hybrid'>('standard');

    useEffect(() => {
        if (selectedPlaceId && places.length > 0) {
            const place = places.find(p => p.id === selectedPlaceId);
            if (place) {
                setSelectedPlace(place);
                mapRef.current?.animateToRegion({
                    latitude: place.latitude,
                    longitude: place.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                });
            }
        }
    }, [selectedPlaceId, places]);

    const handleMarkerPress = (place: Place) => {
        setSelectedPlace(place);
        onPlacePress?.(place);
    };

    const handleMapPress = () => {
        setSelectedPlace(null);
    };

    const getMarkerColor = (place: Place) => {
        if (selectedPlaceId === place.id) return '#FF6B6B';
        if (place.isFavorite) return '#4ECDC4';
        if (place.rating && place.rating >= 4.5) return '#45B7D1';
        return '#96CEB4';
    };

    const getCategoryIcon = (category?: string) => {
        if (!category) return 'location';
        
        const cat = category.toLowerCase();
        if (cat.includes('restaurant') || cat.includes('food')) return 'restaurant';
        if (cat.includes('hotel') || cat.includes('accommodation')) return 'bed';
        if (cat.includes('museum') || cat.includes('cultural')) return 'library';
        if (cat.includes('park') || cat.includes('nature')) return 'leaf';
        if (cat.includes('shopping') || cat.includes('market')) return 'bag';
        if (cat.includes('entertainment') || cat.includes('theater')) return 'musical-notes';
        if (cat.includes('religious') || cat.includes('church') || cat.includes('temple')) return 'church';
        if (cat.includes('transport') || cat.includes('station')) return 'train';
        return 'location';
    };

    const renderMapControls = () => {
        if (!showControls) return null;

        return (
            <View style={styles.mapControls}>
                <TouchableOpacity
                    style={[styles.controlButton, { backgroundColor: theme.card }]}
                    onPress={() => setMapType('standard')}
                >
                    <Ionicons 
                        name="map" 
                        size={20} 
                        color={mapType === 'standard' ? theme.tint : theme.textSecondary} 
                    />
                </TouchableOpacity>
                
                <TouchableOpacity
                    style={[styles.controlButton, { backgroundColor: theme.card }]}
                    onPress={() => setMapType('satellite')}
                >
                    <Ionicons 
                        name="globe" 
                        size={20} 
                        color={mapType === 'satellite' ? theme.tint : theme.textSecondary} 
                    />
                </TouchableOpacity>
                
                <TouchableOpacity
                    style={[styles.controlButton, { backgroundColor: theme.card }]}
                    onPress={() => setMapType('hybrid')}
                >
                    <Ionicons 
                        name="layers" 
                        size={20} 
                        color={mapType === 'hybrid' ? theme.tint : theme.textSecondary} 
                    />
                </TouchableOpacity>
            </View>
        );
    };

    const renderPlaceInfo = () => {
        if (!selectedPlace) return null;

        return (
            <View style={[styles.placeInfo, { backgroundColor: theme.card }]}>
                <View style={styles.placeInfoContent}>
                    <View style={styles.placeHeader}>
                        <Text style={[styles.placeName, { color: theme.text }]} numberOfLines={1}>
                            {selectedPlace.name}
                        </Text>
                        {selectedPlace.isFavorite && (
                            <Ionicons name="heart" size={16} color="#FF6B6B" />
                        )}
                    </View>
                    
                    {selectedPlace.category && (
                        <Text style={[styles.placeCategory, { color: theme.textSecondary }]} numberOfLines={1}>
                            {selectedPlace.category}
                        </Text>
                    )}
                    
                    {selectedPlace.rating && (
                        <View style={styles.ratingContainer}>
                            <Ionicons name="star" size={14} color="#FFD700" />
                            <Text style={[styles.ratingText, { color: theme.textSecondary }]}>
                                {selectedPlace.rating.toFixed(1)}
                            </Text>
                        </View>
                    )}
                    
                    {selectedPlace.address && (
                        <Text style={[styles.placeAddress, { color: theme.textSecondary }]} numberOfLines={2}>
                            {selectedPlace.address}
                        </Text>
                    )}
                </View>
                
                <TouchableOpacity
                    style={[styles.closeButton, { backgroundColor: theme.background }]}
                    onPress={() => setSelectedPlace(null)}
                >
                    <Ionicons name="close" size={20} color={theme.text} />
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <View style={[styles.container, { height: mapHeight }]}>
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={PROVIDER_GOOGLE}
                initialRegion={initialRegion}
                mapType={mapType}
                showsUserLocation={showUserLocation}
                showsMyLocationButton={showUserLocation}
                showsCompass={true}
                showsScale={true}
                onRegionChangeComplete={onRegionChange}
                onPress={handleMapPress}
            >
                {/* City marker - show when there are no places or when explicitly requested */}
                {showCityMarker && initialRegion && (places.length === 0 || showCityMarker) && (
                    <Marker
                        key="city-center"
                        coordinate={{
                            latitude: initialRegion.latitude,
                            longitude: initialRegion.longitude,
                        }}
                        title={cityName || "City Center"}
                        description="You are here"
                    >
                        <View style={[styles.cityMarkerContainer, { backgroundColor: '#2E86AB' }]}>
                            <Ionicons 
                                name="location" 
                                size={24} 
                                color="white" 
                            />
                        </View>
                    </Marker>
                )}
                
                {/* Places markers */}
                {places.map((place) => (
                    <Marker
                        key={place.id}
                        coordinate={{
                            latitude: place.latitude,
                            longitude: place.longitude,
                        }}
                        onPress={() => handleMarkerPress(place)}
                        pinColor={getMarkerColor(place)}
                    >
                        <View style={[styles.markerContainer, { backgroundColor: getMarkerColor(place) }]}>
                            <Ionicons 
                                name={getCategoryIcon(place.category)} 
                                size={20} 
                                color="white" 
                            />
                        </View>
                    </Marker>
                ))}
            </MapView>
            
            {renderMapControls()}
            {renderPlaceInfo()}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'relative',
        borderRadius: 12,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: 'rgba(0,0,0,0.3)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    map: {
        width: '100%',
        height: '100%',
    },
    mapControls: {
        position: 'absolute',
        top: 16,
        right: 16,
        flexDirection: 'column',
        gap: 8,
    },
    controlButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
        shadowColor: 'rgba(0,0,0,0.2)',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
    },
    placeInfo: {
        position: 'absolute',
        bottom: 16,
        left: 16,
        right: 16,
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 4,
        shadowColor: 'rgba(0,0,0,0.3)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    placeInfoContent: {
        flex: 1,
        marginRight: 12,
    },
    placeHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    placeName: {
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
        marginRight: 8,
    },
    placeCategory: {
        fontSize: 14,
        marginBottom: 4,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    ratingText: {
        fontSize: 12,
        marginLeft: 4,
    },
    placeAddress: {
        fontSize: 12,
        lineHeight: 16,
    },
    closeButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    markerContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: 'white',
        elevation: 2,
        shadowColor: 'rgba(0,0,0,0.3)',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 2,
    },
    cityMarkerContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: 'white',
        elevation: 4,
        shadowColor: 'rgba(0,0,0,0.4)',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.4,
        shadowRadius: 4,
    },
});
