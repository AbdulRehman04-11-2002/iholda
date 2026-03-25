import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Geolocation from 'react-native-geolocation-service';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { locationPermission } from '../../../utils/permissions';
import MapView, { Marker, Region } from 'react-native-maps';
import { GOOGLE_API_KEY } from '../../../utils/constants';
import Screen from '../../../components/Screen';
import type { PickupLocation } from '../../../store/shopping/checkoutslice';

type PickupMapLocation = {
  pickup: PickupLocation;
  coords?: {
    latitude: number;
    longitude: number;
  };
};

type RouteParams = {
  coords?: { latitude: number; longitude: number };
  mode?: 'address' | 'pickup';
  pickupMapLocations?: PickupMapLocation[];
  selectedPickupId?: number;
  flow?: 'giftOrder';
  orderId?: string;
  initialForm?: {
    addressLine1?: string;
    addressLine2?: string;
    postalCode?: string;
    city?: string;
    phoneNumber?: string;
    isDefault?: boolean;
    resolvedAddress?: string;
    mapSelection?: {
      coords?: { latitude: number; longitude: number };
      formattedAddress?: string;
    };
    selectionType?: 'address' | 'pickup';
    selectedPickupLocation?: PickupLocation | null;
  };
};

type PlacePrediction = {
  place_id: string;
  description: string;
  structured_formatting?: {
    main_text?: string;
    secondary_text?: string;
  };
};

const DEFAULT_REGION: Region = {
  latitude: 37.78825,
  longitude: -122.4324,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};
const REGION_DELTA = 0.05;

const getAddressComponent = (components: any[], types: string[]) =>
  components.find((component: any) => types.every(type => component.types?.includes(type)));

const buildGiftOrderAddressForm = (result: any) => {
  const addressComponents = Array.isArray(result?.address_components) ? result.address_components : [];
  const streetNumber = getAddressComponent(addressComponents, ['street_number'])?.long_name ?? '';
  const route = getAddressComponent(addressComponents, ['route'])?.long_name ?? '';
  const neighborhood =
    getAddressComponent(addressComponents, ['sublocality'])?.long_name ??
    getAddressComponent(addressComponents, ['neighborhood'])?.long_name ??
    '';
  const city =
    getAddressComponent(addressComponents, ['locality'])?.long_name ??
    getAddressComponent(addressComponents, ['administrative_area_level_2'])?.long_name ??
    getAddressComponent(addressComponents, ['administrative_area_level_1'])?.long_name ??
    '';
  const postalCode = getAddressComponent(addressComponents, ['postal_code'])?.long_name ?? '';
  const addressLine1 = [streetNumber, route].filter(Boolean).join(' ').trim();

  return {
    addressLine1: addressLine1 || result?.formatted_address || '',
    postalCode,
    city,
    resolvedAddress: result?.formatted_address || '',
    addressLine2: neighborhood,
  };
};

const toKmDistance = (
  from?: { latitude: number; longitude: number },
  to?: { latitude: number; longitude: number }
) => {
  if (!from || !to) return null;
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRadians(to.latitude - from.latitude);
  const dLon = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
};

const getPickupStatus = (hours?: string) => {
  const text = String(hours || '').trim();
  const isClosed = /closed/i.test(text);
  if (isClosed) {
    return { statusText: 'Closed', closeText: '', isOpen: false };
  }
  const closingMatch = text.match(/closes?\s*(.+)$/i);
  return {
    statusText: 'Open',
    closeText: closingMatch?.[0] ?? text,
    isOpen: true,
  };
};

const DeliveryMapScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as RouteParams | undefined;
  const isPickupMode = params?.mode === 'pickup';
  const pickupMapLocations = Array.isArray(params?.pickupMapLocations) ? params.pickupMapLocations : [];
  const initialSelectedPickupId =
    params?.selectedPickupId ?? params?.initialForm?.selectedPickupLocation?.id ?? null;
  const initiallySelectedPickup = pickupMapLocations.find(
    item => item.pickup.id === initialSelectedPickupId
  );
  const mapRef = useRef<MapView | null>(null);
  const skipNextAutocompleteRef = useRef(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(
    params?.coords ?? initiallySelectedPickup?.coords ?? null
  );
  const [currentUserCoords, setCurrentUserCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [selectedPickupId, setSelectedPickupId] = useState<number | null>(initialSelectedPickupId);
  const [isLocating, setIsLocating] = useState(false);
  const [search, setSearch] = useState('');
  const [searchError, setSearchError] = useState('');
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [region, setRegion] = useState<Region | null>(null);
  const [resolvedAddress, setResolvedAddress] = useState<{
    addressLine1: string;
    addressLine2: string;
    postalCode: string;
    city: string;
    resolvedAddress: string;
  } | null>(null);
  const [isResolvingAddress, setIsResolvingAddress] = useState(false);
  const pickupLocationsWithCoords = useMemo(
    () => pickupMapLocations.filter(item => !!item.coords),
    [pickupMapLocations]
  );

  useEffect(() => {
    if (isPickupMode) return;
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
  }, [coords, isPickupMode]);

  useEffect(() => {
    if (!isPickupMode) return;
    let cancelled = false;
    const getLocation = () =>
      new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
        Geolocation.getCurrentPosition(position => resolve(position.coords), reject, {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        });
      });

    locationPermission()
      .then(granted => {
        if (!granted) throw new Error('Location permission denied');
        return getLocation();
      })
      .then(c => {
        if (cancelled) return;
        const userPoint = { latitude: c.latitude, longitude: c.longitude };
        setCurrentUserCoords(userPoint);
        if (!coords) {
          setCoords(userPoint);
          moveMapTo(userPoint.latitude, userPoint.longitude);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [coords, isPickupMode]);

  useEffect(() => {
    if (isPickupMode) return;
    if (!coords) return;
    setRegion(prev => {
      if (prev && prev.latitude === coords.latitude && prev.longitude === coords.longitude) {
        return prev;
      }
      return {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: REGION_DELTA,
        longitudeDelta: REGION_DELTA,
      };
    });
  }, [coords, isPickupMode]);

  useEffect(() => {
    if (!coords) return;

    let cancelled = false;
    const resolveAddress = async () => {
      setIsResolvingAddress(true);

      try {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${coords.latitude},${coords.longitude}&key=${GOOGLE_API_KEY}`
        );
        const data = await response.json();
        const firstResult = data?.results?.[0];

        if (cancelled) return;

        if (data?.status === 'OK' && firstResult) {
          const nextAddress = buildGiftOrderAddressForm(firstResult);
          setResolvedAddress(nextAddress);
          if (nextAddress.resolvedAddress) {
            skipNextAutocompleteRef.current = true;
            setSearch(nextAddress.resolvedAddress);
          }
          return;
        }

        setResolvedAddress(null);
      } catch (error) {
        if (!cancelled) {
          setResolvedAddress(null);
        }
      } finally {
        if (!cancelled) {
          setIsResolvingAddress(false);
        }
      }
    };

    void resolveAddress();

    return () => {
      cancelled = true;
    };
  }, [coords]);

  useEffect(() => {
    if (isPickupMode) return;
    if (skipNextAutocompleteRef.current) {
      skipNextAutocompleteRef.current = false;
      return;
    }

    const query = search.trim();
    if (query.length < 2) {
      setPredictions([]);
      setSearchError('');
      return;
    }

    let cancelled = false;
    const timeout = setTimeout(async () => {
      setIsSearching(true);
      setSearchError('');
      try {
        const bias = coords
          ? `&location=${coords.latitude},${coords.longitude}&radius=50000`
          : '';
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
            query
          )}&key=${GOOGLE_API_KEY}&language=en&types=geocode${bias}`
        );
        const data = await response.json();

        if (cancelled) return;

        if (data?.status === 'OK' && Array.isArray(data?.predictions)) {
          setPredictions(data.predictions);
          return;
        }

        if (data?.status === 'ZERO_RESULTS') {
          setPredictions([]);
          return;
        }

        setPredictions([]);
        setSearchError('Unable to fetch place suggestions.');
      } catch (error) {
        if (!cancelled) {
          setPredictions([]);
          setSearchError('Unable to fetch place suggestions.');
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [coords, isPickupMode, search]);

  useEffect(() => {
    if (!isPickupMode || selectedPickupId === null) return;
    const selected = pickupMapLocations.find(item => item.pickup.id === selectedPickupId);
    if (selected?.coords) {
      moveMapTo(selected.coords.latitude, selected.coords.longitude);
      setCoords(selected.coords);
    }
  }, [isPickupMode, pickupMapLocations, selectedPickupId]);

  const moveMapTo = (latitude: number, longitude: number) => {
    const nextRegion: Region = {
      latitude,
      longitude,
      latitudeDelta: REGION_DELTA,
      longitudeDelta: REGION_DELTA,
    };
    setRegion(nextRegion);
    mapRef.current?.animateToRegion(nextRegion, 300);
  };

  const handlePredictionPress = async (prediction: PlacePrediction) => {
    try {
      setIsSearching(true);
      setSearchError('');
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${prediction.place_id}&fields=geometry,formatted_address,name&key=${GOOGLE_API_KEY}`
      );
      const data = await response.json();
      const location = data?.result?.geometry?.location;

      if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
        setSearchError('Unable to locate that place.');
        return;
      }

      skipNextAutocompleteRef.current = true;
      setSearch(data?.result?.formatted_address || prediction.description);
      setPredictions([]);
      setCoords({ latitude: location.lat, longitude: location.lng });
      moveMapTo(location.lat, location.lng);
    } catch (error) {
      setSearchError('Unable to locate that place.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = async () => {
    const query = search.trim();
    if (!query) return;
    setSearchError('');
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
          query
        )}&key=${GOOGLE_API_KEY}`
      );
      const data = await response.json();
      const first = data?.results?.[0];
      const location = first?.geometry?.location;

      if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
        setSearchError('No results found for that location.');
        return;
      }

      const latitude = Number(location.lat);
      const longitude = Number(location.lng);
      setCoords({ latitude, longitude });
      setPredictions([]);
      moveMapTo(latitude, longitude);
    } catch (error) {
      setSearchError('Search failed. Please try again.');
    }
  };

  const handleUseLocation = () => {
    if (!coords || !resolvedAddress) {
      return;
    }

    navigation.replace('DeliveryAddressScreen' as never, {
      flow: params?.flow,
      orderId: params?.orderId,
      initialForm: {
        ...params.initialForm,
        addressLine1: resolvedAddress.addressLine1,
        addressLine2: resolvedAddress.addressLine2,
        postalCode: resolvedAddress.postalCode,
        city: resolvedAddress.city,
        resolvedAddress: resolvedAddress.resolvedAddress,
        mapSelection: {
          coords,
          formattedAddress: resolvedAddress.resolvedAddress,
        },
        selectionType: 'address',
        selectedPickupLocation: null,
      },
    } as never);
  };

  const selectPickup = (item: PickupMapLocation) => {
    setSelectedPickupId(item.pickup.id);
    if (item.coords) {
      setCoords(item.coords);
      moveMapTo(item.coords.latitude, item.coords.longitude);
    }
  };

  const confirmPickup = (item: PickupMapLocation) => {
    setSelectedPickupId(item.pickup.id);
    navigation.replace('DeliveryAddressScreen' as never, {
      flow: params?.flow,
      orderId: params?.orderId,
      initialForm: {
        ...params?.initialForm,
        selectionType: 'pickup',
        selectedPickupLocation: item.pickup,
      },
    } as never);
  };

  const showLoader = !isPickupMode && isLocating && !coords;
  const selectedAddressLabel =
    resolvedAddress?.resolvedAddress || params?.initialForm?.resolvedAddress || '';
  const isUseLocationDisabled = !coords || isResolvingAddress || !resolvedAddress?.resolvedAddress;

  return (
    <Screen background="white" statusBarStyle="dark-content">
      <View className="flex-1 bg-white">
        {isPickupMode ? (
          <View className="flex-1">
            <View className="h-[52px] bg-white border-b border-[#E5E7EB] px-4 items-center justify-center">
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                className="absolute left-4 flex-row items-center"
              >
                <MaterialIcons name="arrow-back-ios" size={18} color="#007AFF" />
                <Text className="text-[#007AFF] text-[16px] font-semibold">Back</Text>
              </TouchableOpacity>
              <Text className="text-[18px] font-semibold text-black">Pickup Locations</Text>
            </View>

            <View className="h-[44%] relative overflow-hidden">
              <MapView
                ref={mapRef}
                style={StyleSheet.absoluteFillObject}
                initialRegion={DEFAULT_REGION}
                region={region ?? undefined}
                showsUserLocation
                showsMyLocationButton={false}
              >
                {pickupLocationsWithCoords.map(item => {
                  const isSelected = selectedPickupId === item.pickup.id;
                  return item.coords ? (
                    <Marker
                      key={item.pickup.id}
                      coordinate={item.coords}
                      title={item.pickup.name}
                      pinColor={isSelected ? '#329211' : '#E7000B'}
                      onPress={() => {
                        selectPickup(item);
                      }}
                    />
                  ) : null;
                })}
                {currentUserCoords ? (
                  <Marker
                    coordinate={currentUserCoords}
                    pinColor="#2B7FFF"
                    title="Your Location"
                    description="Current location"
                  />
                ) : null}
              </MapView>

              <View className="absolute right-3 bottom-3 bg-[rgba(255,255,255,0.8)] rounded px-2 py-1">
                <Text className="text-[12px] text-[#4A5565]">Interactive Map View</Text>
              </View>
            </View>

            <View className="bg-[#F3F4F6] border-y border-[#F3F4F6] px-4 py-3">
              <Text className="text-[16px] font-semibold text-[#0A0A0A]">Available Locations</Text>
              <Text className="text-[12px] text-[#6A7282] mt-1">
                Tap on a location to see it on the map
              </Text>
            </View>

            <View className="flex-1 bg-white">
              {pickupMapLocations.length === 0 ? (
                <View className="flex-1 items-center justify-center pb-16">
                  <Text className="text-[14px] text-gray-500 text-center">
                    No pickup locations are available right now.
                  </Text>
                </View>
              ) : (
                <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                  {pickupMapLocations.map(item => {
                    const isSelected = selectedPickupId === item.pickup.id;
                    const distanceKm = toKmDistance(currentUserCoords ?? undefined, item.coords);
                    const { statusText, closeText, isOpen } = getPickupStatus(item.pickup.hours);
                    const typeLabel =
                      item.pickup.type && item.pickup.type.trim().length > 0
                        ? item.pickup.type
                        : 'Restaurant';
                    return (
                      <TouchableOpacity
                        key={item.pickup.id}
                        activeOpacity={0.85}
                        onPress={() => selectPickup(item)}
                        className={`px-4 py-3 border-b border-[#F3F4F6] ${
                          isSelected ? 'bg-[#D4E8CD] border-l-[4px] border-l-[#329211]' : 'bg-white'
                        }`}
                      >
                        <View className="flex-row gap-3">
                          <View className="relative">
                            <Image
                              source={{ uri: item.pickup.image }}
                              className={`w-28 h-28 rounded-[10px] ${
                                isSelected ? 'border-2 border-[#329211]' : ''
                              }`}
                              resizeMode="cover"
                            />
                            {isSelected ? (
                              <View className="absolute -right-2 -top-2 w-6 h-6 rounded-full bg-[#329211] border-2 border-white items-center justify-center">
                                <View className="w-3 h-3 rounded-full bg-white" />
                              </View>
                            ) : null}
                          </View>

                          <View className="flex-1">
                            <View className="flex-row items-center">
                              <Text className="text-[14px] font-semibold text-black">{item.pickup.name}</Text>
                              {isSelected ? (
                                <Text className="text-[12px] font-medium text-[#329211] ml-2">
                                  Selected
                                </Text>
                              ) : null}
                            </View>

                            <View className="mt-1">
                              <Text className="text-[12px] text-[#4A5565]">
                                {typeLabel} <Text className="text-[#4A5565]">•</Text>{' '}
                                {item.pickup.location || 'Location unavailable'}
                              </Text>
                              <Text className="text-[12px] text-[#4A5565] mt-1">
                                {distanceKm !== null ? `${distanceKm.toFixed(1)} km` : '— km'}{' '}
                                <Text className="text-[#99A1AF]">•</Text>{' '}
                                <Text className={isOpen ? 'text-[#00A63E] font-medium' : 'text-[#E7000B] font-medium'}>
                                  {statusText}
                                </Text>
                                {closeText ? (
                                  <>
                                    <Text className="text-[#99A1AF]"> • </Text>
                                    {closeText}
                                  </>
                                ) : null}
                              </Text>
                            </View>

                            <TouchableOpacity
                              activeOpacity={0.85}
                              disabled={!isOpen}
                              onPress={() => confirmPickup(item)}
                              className={`mt-3 h-7 rounded-[10px] px-4 items-center justify-center self-start ${
                                !isOpen
                                  ? 'bg-[#F3F4F6]'
                                  : isSelected
                                  ? 'bg-[#329211]'
                                  : 'bg-black'
                              }`}
                            >
                              <Text
                                className={`text-[12px] font-medium ${
                                  !isOpen ? 'text-[#99A1AF]' : 'text-white'
                                }`}
                              >
                                {!isOpen ? 'Closed' : isSelected ? 'Selected' : 'Select Location'}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          </View>
        ) : (
          <>
            <MapView
              ref={mapRef}
              style={StyleSheet.absoluteFillObject}
              initialRegion={DEFAULT_REGION}
              region={region ?? undefined}
              showsUserLocation
              onPress={event => {
                const { latitude, longitude } = event.nativeEvent.coordinate;
                setCoords({ latitude, longitude });
                setPredictions([]);
              }}
            >
              {coords ? (
                <Marker
                  coordinate={{ latitude: coords.latitude, longitude: coords.longitude }}
                  title="Selected location"
                />
              ) : null}
            </MapView>

            <View className="absolute top-4 left-4 right-4 z-20">
              <View
                className="rounded-full border border-[#CECECE] px-3 py-[7px] flex-row items-center"
                style={styles.overlaySurface}
              >
                <TouchableOpacity onPress={() => navigation.goBack()} className="pr-2">
                  <MaterialIcons name="arrow-back-ios" size={20} color="#000" />
                </TouchableOpacity>
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search for a location"
                  placeholderTextColor="#7a7a7a"
                  className="flex-1 text-black text-[14px] pl-1 pr-2 py-1"
                  returnKeyType="search"
                  onSubmitEditing={handleSearch}
                />
                <TouchableOpacity onPress={handleSearch} className="pl-1">
                  <MaterialIcons name="search" size={20} color="#666" />
                </TouchableOpacity>
              </View>

              {(isSearching || predictions.length > 0 || searchError) && (
                <View
                  className="mt-2 rounded-2xl overflow-hidden border border-[#E5E5E5]"
                  style={styles.overlaySurface}
                >
                  {isSearching && (
                    <View className="px-4 py-3 flex-row items-center">
                      <ActivityIndicator size="small" color="#555" />
                      <Text className="text-[13px] text-gray-500 ml-2">Searching places...</Text>
                    </View>
                  )}

                  {!isSearching && searchError ? (
                    <Text className="text-xs text-red-500 px-4 py-3">{searchError}</Text>
                  ) : null}

                  {!isSearching && predictions.length > 0 ? (
                    <ScrollView keyboardShouldPersistTaps="handled" className="max-h-72">
                      {predictions.map(item => (
                        <TouchableOpacity
                          key={item.place_id}
                          className="px-4 py-3 border-b border-[#F0F0F0]"
                          onPress={() => handlePredictionPress(item)}
                        >
                          <Text className="text-[14px] text-black">
                            {item.structured_formatting?.main_text || item.description}
                          </Text>
                          {item.structured_formatting?.secondary_text ? (
                            <Text className="text-[12px] text-gray-500 mt-1">
                              {item.structured_formatting.secondary_text}
                            </Text>
                          ) : null}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  ) : null}
                </View>
              )}
            </View>
          </>
        )}

        {showLoader ? (
          <View className="absolute inset-0 items-center justify-center z-10">
            <View className="px-4 py-3 rounded-xl items-center" style={styles.loaderSurface}>
              <ActivityIndicator size="large" color="#000" />
              <Text className="mt-2 text-gray-500">Fetching your location...</Text>
            </View>
          </View>
        ) : null}

        {!isPickupMode ? (
          <View className="absolute bottom-0 left-0 right-0 px-4 pb-6">
            <View className="rounded-[20px] px-4 pb-4 pt-4" style={styles.overlaySurface}>
              <Text className="text-[15px] font-semibold text-black">Selected delivery location</Text>
              <Text className="mt-2 text-[13px] leading-5 text-[#5D5D5D]">
                {selectedAddressLabel || 'Tap on the map or search to choose a delivery location.'}
              </Text>
              {isResolvingAddress ? (
                <View className="mt-3 flex-row items-center">
                  <ActivityIndicator size="small" color="#555" />
                  <Text className="ml-2 text-[13px] text-[#6A6A6A]">Preparing address details...</Text>
                </View>
              ) : null}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleUseLocation}
                disabled={isUseLocationDisabled}
                className={`mt-4 rounded-full py-4 ${
                  isUseLocationDisabled ? 'bg-[#A6A6A6]' : 'bg-black'
                }`}
              >
                <Text className="text-center text-[15px] font-semibold text-white">
                  Use this location
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  overlaySurface: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  loaderSurface: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
});

export default DeliveryMapScreen;
