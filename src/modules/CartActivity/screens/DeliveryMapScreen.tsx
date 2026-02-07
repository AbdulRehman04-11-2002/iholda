import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Geolocation from 'react-native-geolocation-service';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { locationPermission } from '../../../utils/permissions';
import MapView, { Marker, Region } from 'react-native-maps';
import { GOOGLE_API_KEY } from '../../../utils/constants';

type RouteParams = {
  coords?: { latitude: number; longitude: number };
};

const DeliveryMapScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as RouteParams | undefined;
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(
    params?.coords ?? null
  );
  const [isLocating, setIsLocating] = useState(false);
  const [search, setSearch] = useState('');
  const [searchError, setSearchError] = useState('');
  const [region, setRegion] = useState<Region | null>(null);

  const latitudeDelta = 0.05;
  const longitudeDelta = 0.05;

  useEffect(() => {
    if (coords) return;
    let cancelled = false;
    const getLocation = () =>
      new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
        Geolocation.getCurrentPosition(position => resolve(position.coords), reject, {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        });
      });

    setIsLocating(true);
    locationPermission()
      .then(granted => {
        if (!granted) throw new Error('Location permission denied');
        return getLocation();
      })
      .then(c => {
        if (!cancelled) setCoords({ latitude: c.latitude, longitude: c.longitude });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsLocating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [coords]);

  useEffect(() => {
    if (!coords) return;
    setRegion(prev => {
      if (prev && prev.latitude === coords.latitude && prev.longitude === coords.longitude) {
        return prev;
      }
      return {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta,
        longitudeDelta,
      };
    });
  }, [coords]);

  const handleSearch = async () => {
    const query = search.trim();
    if (!query) return;
    setSearchError('');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
          query
        )}`,
        {
          headers: {
            'User-Agent': 'iHolda',
            Accept: 'application/json',
          },
        }
      );
      const results = await response.json();
      const first = Array.isArray(results) ? results[0] : null;
      if (!first || !first.lat || !first.lon) {
        setSearchError('No results found for that location.');
        return;
      }
      const latitude = Number(first.lat);
      const longitude = Number(first.lon);
      if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
        setSearchError('Unable to locate that place.');
        return;
      }
      setCoords({ latitude, longitude });
    } catch (error) {
      setSearchError('Search failed. Please try again.');
    }
  };

  const showLoader = isLocating && !coords;

  return (
    <View className="flex-1 bg-white">
      <View className="px-4 pt-4 pb-2 flex-row items-center">
        <TouchableOpacity onPress={() => navigation.goBack()} className="pr-3">
          <MaterialIcons name="arrow-back-ios" size={22} color="#000" />
        </TouchableOpacity>
        <View className="flex-1 relative">
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search for a location"
            placeholderTextColor="#7a7a7a"
            className="rounded-full border border-[#CECECE] text-black text-[14px] pl-[16px] pr-[40px] py-[9px]"
            returnKeyType="search"
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity onPress={handleSearch} className="absolute right-3 top-2">
            <MaterialIcons name="search" size={20} color="#666" />
          </TouchableOpacity>
        </View>
      </View>
      {searchError ? <Text className="text-xs text-red-500 px-6 pb-2">{searchError}</Text> : null}

      {showLoader ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#000" />
          <Text className="mt-2 text-gray-500">Fetching your location...</Text>
        </View>
      ) : (
        <MapView
          style={{ flex: 1 }}
          region={region ?? undefined}
          showsUserLocation
          onPress={event => {
            const { latitude, longitude } = event.nativeEvent.coordinate;
            setCoords({ latitude, longitude });
          }}
        >
          {coords ? (
            <Marker
              coordinate={{ latitude: coords.latitude, longitude: coords.longitude }}
              title="Selected location"
            />
          ) : null}
        </MapView>
      )}
    </View>
  );
};

export default DeliveryMapScreen;
