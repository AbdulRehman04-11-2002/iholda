import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import ArrowLeft from 'react-native-vector-icons/MaterialIcons';
import Info from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import Geolocation from 'react-native-geolocation-service';
import { useDeliveryAddress } from '../hooks/useDeliveryAddress';
import type { Address, PickupLocation } from '../../../store/shopping/checkoutslice';
import { toast } from 'sonner-native';
import { useNearbyRestaurantsQuery } from '../../../services/restaurants/restaurants.query';
import { locationPermission } from '../../../utils/permissions';
import { KeyboardAwareScrollView, KeyboardStickyFooter } from '../../../components/keyboard';
import Screen from '../../../components/Screen';

type DeliveryAddressForm = {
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

type DeliveryAddressRouteParams = {
  flow?: 'giftOrder';
  orderId?: string;
  initialForm?: DeliveryAddressForm;
};

type PickupMapLocation = {
  pickup: PickupLocation;
  coords?: {
    latitude: number;
    longitude: number;
  };
};

const DeliveryAddressScreen = () => {
  const navigation = useNavigation();
  const anyNavigation = navigation as any;
  const route = useRoute();
  const routeParams = (route.params as DeliveryAddressRouteParams | undefined) ?? undefined;
  const isGiftOrderFlow = routeParams?.flow === 'giftOrder';
  const giftOrderId = routeParams?.orderId;
  const initialForm = routeParams?.initialForm;
  const { delivery, selectAddress, selectPickupLocation, saveNewAddress } = useDeliveryAddress();

  // Form state
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  // Inline validation errors (keyed by field name)
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Selection state
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedPickupLocation, setSelectedPickupLocation] = useState<PickupLocation | null>(null);

  // User location for nearby restaurants
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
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
      .then(() => getLocation())
      .then(c => {
        if (!cancelled) setCoords(c);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const nearbyQuery = useNearbyRestaurantsQuery({
    latitude: coords?.latitude,
    longitude: coords?.longitude,
    enabled: !!coords?.latitude && !!coords?.longitude,
  });

  const rawShops = nearbyQuery.data?.data?.cartpoShops ?? [];

  const pickupMapLocations: PickupMapLocation[] = useMemo(() => {
    return rawShops.map((shop: any, index: number) => {
      const imageUri =
        typeof shop?.coverImage === 'string'
          ? shop.coverImage
          : Array.isArray(shop?.photos) && typeof shop.photos[0] === 'string'
          ? shop.photos[0]
          : 'https://via.placeholder.com/150';
      const opening = shop?.opening;
      const hours =
        opening && typeof opening.to === 'string' ? `Open • Closes ${opening.to}` : 'Open';
      const coordinates = Array.isArray(shop?.location?.coordinates)
        ? shop.location.coordinates
        : Array.isArray(shop?.coordinates)
        ? shop.coordinates
        : null;
      const longitude =
        coordinates && typeof coordinates[0] === 'number' ? Number(coordinates[0]) : undefined;
      const latitude =
        coordinates && typeof coordinates[1] === 'number' ? Number(coordinates[1]) : undefined;
      const pickup: PickupLocation = {
        id: index,
        name: shop?.name ?? 'Restaurant',
        type: shop?.type ?? 'Restaurant',
        location: shop?.address ?? '',
        hours,
        image: imageUri,
      };
      return {
        pickup,
        coords:
          typeof latitude === 'number' && typeof longitude === 'number'
            ? { latitude, longitude }
            : undefined,
      };
    });
  }, [rawShops]);

  const pickupLocations: PickupLocation[] = useMemo(
    () => pickupMapLocations.map(item => item.pickup),
    [pickupMapLocations]
  );

  useEffect(() => {
    if (initialForm) {
      setAddressLine1(initialForm?.addressLine1 ?? '');
      setAddressLine2(initialForm?.addressLine2 ?? '');
      setCity(initialForm?.city ?? '');
      setPostalCode(initialForm?.postalCode ?? '');
      setPhoneNumber(initialForm?.phoneNumber ?? '');
      setIsDefault(initialForm?.isDefault ?? false);
      setSelectedPickupLocation(initialForm?.selectedPickupLocation ?? null);
      setSelectedOption(
        initialForm?.selectionType === 'pickup' && initialForm?.selectedPickupLocation
          ? `pickup-${initialForm.selectedPickupLocation.id}`
          : 'address'
      );
      return;
    }

    if (delivery.type === 'address' && delivery.addressDetails) {
      const details = delivery.addressDetails;
      setAddressLine1(details.addressLine1 || '');
      setAddressLine2(details.addressLine2 || '');
      setCity(details.city || '');
      setPostalCode(details.postalCode || '');
      setPhoneNumber(details.phoneNumber || '');
      setIsDefault(details.isDefault || false);
      setSelectedOption('address');
      setSelectedPickupLocation(null);
      return;
    }

    if (delivery.type === 'pickup') {
      setSelectedPickupLocation(delivery.pickupDetails ?? null);
      setSelectedOption(
        delivery.selectedPickupId !== undefined ? `pickup-${delivery.selectedPickupId}` : null
      );
      return;
    }

    setSelectedOption(null);
    setSelectedPickupLocation(null);
  }, [delivery, initialForm, isGiftOrderFlow]);

  const clearFieldError = (field: string) => {
    setErrors(prev => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateForm = (): boolean => {
    const next: Record<string, string> = {};

    const trimmedAddress = addressLine1.trim();
    if (!trimmedAddress) {
      next.addressLine1 = 'Please enter your address';
    }

    const trimmedCity = city.trim();
    if (!trimmedCity) {
      next.city = 'Please enter your town or city';
    }

    const trimmedPostal = postalCode.trim();
    if (!trimmedPostal) {
      next.postalCode = 'Please enter your postal code';
    }

    const trimmedPhone = phoneNumber.trim().replace(/\s/g, '');
    if (!trimmedPhone) {
      next.phoneNumber = 'Please enter your phone number';
    } else if (!/^\+?[\d\s-]{10,20}$/.test(trimmedPhone)) {
      next.phoneNumber = 'Enter a valid phone number (e.g. +44 7700 900000)';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleConfirm = () => {
    if (selectedOption?.startsWith('pickup-')) {
      const locationId = parseInt(selectedOption.split('-')[1]);
      const location =
        selectedPickupLocation?.id === locationId
          ? selectedPickupLocation
          : pickupLocations.find(loc => loc.id === locationId);

      if (location) {
        if (isGiftOrderFlow && giftOrderId) {
          const deliveryAddress = `Pickup: ${location.name}, ${location.location}`;

          anyNavigation.navigate('MomentsStackNav', {
            screen: 'GiftOrderDetails',
            params: {
              orderId: giftOrderId,
              deliveryAddress,
              deliveryForm: {
                addressLine1,
                addressLine2,
                city,
                postalCode,
                phoneNumber,
                isDefault,
                resolvedAddress: initialForm?.resolvedAddress,
                mapSelection: initialForm?.mapSelection,
                selectionType: 'pickup',
                selectedPickupLocation: location,
              },
            },
          } as never);
          return;
        }

        selectPickupLocation(location);
      } else {
        toast.error('Selected pickup location is no longer available');
      }
    } else {
      if (validateForm()) {
        if (isGiftOrderFlow && giftOrderId) {
          const deliveryAddress = [
            addressLine1.trim(),
            addressLine2.trim(),
            postalCode.trim(),
            city.trim(),
          ]
            .filter(Boolean)
            .join(', ');

          anyNavigation.navigate('MomentsStackNav', {
            screen: 'GiftOrderDetails',
            params: {
              orderId: giftOrderId,
              deliveryAddress,
              deliveryForm: {
                addressLine1,
                addressLine2,
                city,
                postalCode,
                phoneNumber,
                isDefault,
                resolvedAddress: initialForm?.resolvedAddress,
                mapSelection: initialForm?.mapSelection,
                selectionType: 'address',
                selectedPickupLocation: null,
              },
            },
          } as never);
          return;
        }

        const newAddress = saveNewAddress({
          addressLine1,
          addressLine2,
          city,
          postalCode,
          phoneNumber,
          isDefault,
          label: 'Home', // Default label
        });
        if (newAddress) {
          navigation.goBack();
        }
      }
    }
  };

  // Render a saved address item
  const renderSavedAddress = (address: Address) => (
    <TouchableOpacity
      key={address.id}
      className="border border-gray-200 rounded-lg p-3 mb-3"
      onPress={() => {
        selectAddress(address);
      }}
    >
      <View className="flex-row justify-between">
        <View>
          <Text className="font-medium">{address.label || 'Address'}</Text>
          <Text className="text-gray-600">{address.addressLine1}</Text>
          {address.addressLine2 && <Text className="text-gray-600">{address.addressLine2}</Text>}
          <Text className="text-gray-600">
            {address.city}, {address.postalCode}
          </Text>
          <Text className="text-gray-600">{address.phoneNumber}</Text>
        </View>
        <View className="justify-center">
          {address.isDefault && (
            <View className="bg-green-100 px-2 py-1 rounded">
              <Text className="text-green-700 text-xs">Default</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const handleOpenMap = () => {
    anyNavigation.navigate('DeliveryMapScreen', {
      coords: initialForm?.mapSelection?.coords ?? coords,
      mode: 'pickup',
      pickupMapLocations,
      selectedPickupId: selectedPickupLocation?.id,
      flow: isGiftOrderFlow ? 'giftOrder' : undefined,
      orderId: giftOrderId,
      initialForm: {
        addressLine1,
        addressLine2,
        city,
        postalCode,
        phoneNumber,
        isDefault,
        resolvedAddress: initialForm?.resolvedAddress,
        mapSelection: initialForm?.mapSelection,
        selectionType: 'pickup',
        selectedPickupLocation,
      },
    } as never);
  };

  return (
    <Screen background="white" statusBarStyle="dark-content">
      <View className="flex-1 bg-white">
        <View className="px-4 py-3 border-b border-gray-200 flex-row items-center w-full ">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="pr-4 flex-row items-center absolute left-4 z-10"
          >
            <ArrowLeft size={28} name="chevron-left" />
            <Text className="text-black text-[17px] mb-[1px] -ml-1">Back</Text>
          </TouchableOpacity>
          <Text className="text-[18px] font-medium flex-1 text-center">Delivery Address</Text>
        </View>

        <KeyboardAwareScrollView className="flex-1">
          {/* New Address Section */}
          <View className="p-4">
            <Text className="text-sm text-gray-500 mb-2">1) Input address</Text>

            <View className="mb-3">
              <Text className="mb-1 text-sm font-medium">Address line 1</Text>
              <TextInput
                placeholderTextColor={'gray'}
                className={`border rounded-md p-3 text-base text-black ${
                  errors.addressLine1 ? 'border-red-500' : 'border-gray-300'
                }`}
                value={addressLine1}
                onChangeText={t => {
                  setAddressLine1(t);
                  clearFieldError('addressLine1');
                }}
                placeholder="Street address"
              />
              {errors.addressLine1 ? (
                <Text className="mt-1 text-sm text-red-500">{errors.addressLine1}</Text>
              ) : null}
            </View>

            <View className="mb-3">
              <Text className="mb-1 text-sm font-medium">Postal code</Text>
              <TextInput
                placeholderTextColor={'gray'}
                className={`border rounded-md p-3 text-base text-black ${
                  errors.postalCode ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Postal code"
                value={postalCode}
                onChangeText={t => {
                  setPostalCode(t);
                  clearFieldError('postalCode');
                }}
              />
              {errors.postalCode ? (
                <Text className="mt-1 text-sm text-red-500">{errors.postalCode}</Text>
              ) : null}
            </View>

            <View className="mb-3">
              <Text className="mb-1 text-sm font-medium">Town/City</Text>
              <TextInput
                placeholderTextColor={'gray'}
                className={`border rounded-md p-3 text-base text-black ${
                  errors.city ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Town or city"
                value={city}
                onChangeText={t => {
                  setCity(t);
                  clearFieldError('city');
                }}
              />
              {errors.city ? (
                <Text className="mt-1 text-sm text-red-500">{errors.city}</Text>
              ) : null}
            </View>

            <View className="mb-3">
              <Text className="mb-1 text-sm font-medium">Confirm phone number</Text>
              <TextInput
                placeholderTextColor={'gray'}
                className={`border rounded-md p-3 text-base text-black ${
                  errors.phoneNumber ? 'border-red-500' : 'border-gray-300'
                }`}
                value={phoneNumber}
                onChangeText={t => {
                  setPhoneNumber(t);
                  clearFieldError('phoneNumber');
                }}
                placeholder="e.g. +44 7700 900000"
                keyboardType="phone-pad"
              />
              {errors.phoneNumber ? (
                <Text className="mt-1 text-sm text-red-500">{errors.phoneNumber}</Text>
              ) : null}
            </View>

            {/* <View className="mb-6 flex-row items-center">
            <TouchableOpacity 
              onPress={() => setIsDefault(!isDefault)}
              className="flex-row items-center"
            >
              <View className={`w-5 h-5 rounded border ${isDefault ? 'bg-black border-black' : 'border-gray-400'} mr-2 items-center justify-center`}>
                {isDefault && <Text className="text-white">✓</Text>}
              </View>
              <Text>Set as default address</Text>
            </TouchableOpacity>
          </View> */}

            <View className="items-center mb-4">
              <Text className="text-lg font-medium">Or</Text>
            </View>

            <View className="mb-2 flex-row justify-between items-center">
              <Text className="text-sm text-gray-500">Select a Pickup location</Text>
              <View className="flex-row items-center">
                <TouchableOpacity
                  className="mr-1"
                  onPress={handleOpenMap}
                >
                  <Text className="text-blue-500">view map</Text>
                </TouchableOpacity>
                <Info size={16} name="info" />
              </View>
            </View>

            {nearbyQuery.isLoading || nearbyQuery.isFetching ? (
              <View className="flex-row mb-6 items-center justify-center py-8">
                <ActivityIndicator size="small" />
                <Text className="ml-2 text-gray-500">Loading nearby restaurants...</Text>
              </View>
            ) : pickupLocations.length === 0 ? (
              <View className="mb-6 py-6">
                <Text className="text-sm text-gray-500 text-center">
                  No nearby pickup locations found. Enter an address above or enable location to see
                  options.
                </Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 16, paddingRight: 24 }}
                className="mb-6"
              >
                {pickupLocations.map(location => {
                  const isSelected = selectedOption === `pickup-${location.id}`;
                  return (
                    <TouchableOpacity
                      key={location.id}
                      className="w-[180px] mr-3 border border-gray-200 rounded-lg overflow-hidden bg-white"
                      activeOpacity={0.8}
                      onPress={() => {
                        const optionId = `pickup-${location.id}`;
                        setSelectedOption(prev => {
                          if (prev === optionId) {
                            setSelectedPickupLocation(null);
                            return null;
                          }
                          setSelectedPickupLocation(location);
                          return optionId;
                        });
                      }}
                    >
                      <View className="relative w-[180px] h-32">
                        <Image
                          source={{ uri: location.image }}
                          className="w-[180px] h-32 bg-gray-100"
                          resizeMode="cover"
                        />
                        <View className="absolute right-2 top-2 w-6 h-6 justify-center items-center">
                          <View
                            className={`w-6 h-6 rounded-full border-2 justify-center items-center ${
                              isSelected ? 'bg-black border-black' : 'bg-white border-gray-400'
                            }`}
                          >
                            {isSelected ? (
                              <View className="w-2.5 h-2.5 rounded-full bg-white" />
                            ) : null}
                          </View>
                        </View>
                      </View>
                      <View className="p-2">
                        <Text className="text-sm font-semibold text-black mb-0.5" numberOfLines={1}>
                          {location.name}
                        </Text>
                        <Text className="text-xs text-gray-500 mb-0.5" numberOfLines={1}>
                          Type • {location.type}
                        </Text>
                        <Text className="text-xs text-gray-500 mb-0.5" numberOfLines={1}>
                          Location • {location.location || '—'}
                        </Text>
                        <Text className="text-xs text-green-600 mt-0.5" numberOfLines={1}>
                          {location.hours}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </KeyboardAwareScrollView>

        <KeyboardStickyFooter>
          <View className="p-4 border-t border-gray-200 bg-white">
            <TouchableOpacity
              className="bg-black py-4 rounded-full items-center"
              onPress={handleConfirm}
            >
              <Text className="text-white font-medium">Confirm</Text>
            </TouchableOpacity>
          </View>
        </KeyboardStickyFooter>
      </View>
    </Screen>
  );
};

export default DeliveryAddressScreen;
