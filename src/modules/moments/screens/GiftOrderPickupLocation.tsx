import React from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import Geolocation from 'react-native-geolocation-service';
import { locationPermission } from '../../../utils/permissions';
import { useNearbyRestaurantsQuery } from '../../../services/restaurants/restaurants.query';
import { KeyboardStickyFooter } from '../../../components/keyboard';
import CustomHeader from '../../../components/Header/CustomHeader';
import Screen from '../../../components/Screen';

type PickupLocation = {
  id: number;
  name: string;
  type: string;
  location: string;
  hours: string;
  image: string;
};

const GiftOrderPickupLocation = ({ navigation, route }: any) => {
  const orderId = route.params?.orderId;
  const initialForm = route.params?.initialForm;
  const [city, setCity] = React.useState(initialForm?.city ?? '');
  const [selectedLocationId, setSelectedLocationId] = React.useState<number | null>(
    initialForm?.selectedLocation?.id ?? null
  );
  const [coords, setCoords] = React.useState<{ latitude: number; longitude: number } | null>(null);
  const [cityError, setCityError] = React.useState('');
  const [pickupError, setPickupError] = React.useState('');

  React.useEffect(() => {
    let cancelled = false;
    const getLocation = () =>
      new Promise<{ latitude: number; longitude: number }>((resolve, reject) => {
        Geolocation.getCurrentPosition(
          position => resolve(position.coords),
          reject,
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
      });

    locationPermission()
      .then(() => getLocation())
      .then(locationCoords => {
        if (!cancelled) {
          setCoords({
            latitude: locationCoords.latitude,
            longitude: locationCoords.longitude,
          });
        }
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

  const pickupLocations: PickupLocation[] = React.useMemo(() => {
    const rawShops = nearbyQuery.data?.data?.cartpoShops ?? [];

    return rawShops.map((shop: any, index: number) => {
      const imageUri =
        typeof shop?.coverImage === 'string'
          ? shop.coverImage
          : Array.isArray(shop?.photos) && typeof shop.photos[0] === 'string'
          ? shop.photos[0]
          : 'https://via.placeholder.com/300';

      const opening = shop?.opening;
      const hours =
        opening && typeof opening.to === 'string' ? `Open · Closes ${opening.to}` : 'Open';

      return {
        id: index,
        name: shop?.name ?? 'Cartpo seller name',
        type: shop?.type ?? 'Restaurant',
        location: shop?.address ?? '',
        hours,
        image: imageUri,
      };
    });
  }, [nearbyQuery.data?.data?.cartpoShops]);

  const selectedLocation =
    pickupLocations.find(location => location.id === selectedLocationId) ??
    initialForm?.selectedLocation ??
    null;

  const handleViewMap = () => {
    navigation.getParent()?.navigate('DeliveryMapScreen', { coords });
  };

  const handleConfirmPickupLocation = () => {
    let hasError = false;

    if (!city.trim()) {
      setCityError('Town/City is required');
      hasError = true;
    } else {
      setCityError('');
    }

    if (!selectedLocation) {
      setPickupError('Select a pickup location');
      hasError = true;
    } else {
      setPickupError('');
    }

    if (hasError || !selectedLocation) return;

    const deliveryAddress = `Pickup: ${selectedLocation.name}, ${selectedLocation.location}${
      city.trim() ? `, ${city.trim()}` : ''
    }`;

    navigation.navigate({
      name: 'GiftOrderDetails',
      params: {
        orderId,
        selectedDelivery: 'pickup',
        deliveryAddress,
        pickupForm: {
          city,
          selectedLocation,
        },
      },
      merge: true,
    } as never);
  };

  return (
    <Screen background="white" statusBarStyle="dark-content">
      <View className="flex-1 bg-white">
        <View className="border-b border-[#E5E5E5] px-4 pb-3 pt-3">
          <CustomHeader
            showBackIcon
            showBackText="Back"
            centerComponent={
              <Text className="text-[16px] font-semibold text-black">Pickup Location</Text>
            }
          />
        </View>

        <View className="flex-1">
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            <View className="px-5 pb-10 pt-8">
              <View>
                <Text className="mb-3 text-[15px] text-[#2B2B2B]">Enter town/City</Text>
                <TextInput
                  value={city}
                  onChangeText={value => {
                    setCity(value);
                    if (cityError) setCityError('');
                  }}
                  placeholder="input"
                  placeholderTextColor="#A2A2A2"
                  className="rounded-[12px] border px-4 py-4 text-[15px] text-black"
                  style={{ borderColor: cityError ? '#DC2626' : '#D0D0D0' }}
                />
                {cityError ? (
                  <Text className="mt-1 text-[12px] text-[#DC2626]">{cityError}</Text>
                ) : null}
              </View>

              <View className="mt-10 flex-row items-center justify-between">
                <Text className="text-[15px] text-[#969696]">Select a Pickup location</Text>
                <View className="flex-row items-center">
                  <TouchableOpacity activeOpacity={0.85} onPress={handleViewMap}>
                    <Text className="text-[16px] font-semibold text-[#0B57FF] underline">
                      View Map
                    </Text>
                  </TouchableOpacity>
                  <Feather name="info" size={18} color="#8A8A8A" style={{ marginLeft: 8 }} />
                </View>
              </View>

              {nearbyQuery.isLoading || nearbyQuery.isFetching ? (
                <View className="items-center justify-center py-12">
                  <ActivityIndicator size="small" color="#777" />
                  <Text className="mt-3 text-[14px] text-[#888888]">
                    Loading nearby pickup locations...
                  </Text>
                </View>
              ) : pickupLocations.length === 0 ? (
                <View className="items-center justify-center py-12">
                  <Text className="text-center text-[14px] text-[#888888]">
                    No nearby pickup locations found right now.
                  </Text>
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 20 }}
                  className="mt-6"
                >
                  {pickupLocations.map(location => {
                    const isSelected = selectedLocationId === location.id;

                    return (
                      <TouchableOpacity
                        key={location.id}
                        activeOpacity={0.85}
                        onPress={() => {
                          setSelectedLocationId(location.id);
                          if (pickupError) setPickupError('');
                        }}
                        className="mr-4 w-[302px] overflow-hidden rounded-[10px] border border-[#D7D7D7] bg-white"
                        style={{
                          shadowColor: '#000',
                          shadowOpacity: 0.08,
                          shadowOffset: { width: 0, height: 4 },
                          shadowRadius: 8,
                          elevation: 2,
                        }}
                      >
                        <View className="relative">
                          <Image
                            source={{ uri: location.image }}
                            className="h-[164px] w-full bg-[#EFEFEF]"
                            resizeMode="cover"
                          />
                          <View
                            className="absolute right-4 top-4 h-8 w-8 items-center justify-center rounded-full border-2 border-white"
                            style={{ backgroundColor: 'rgba(255,255,255,0.7)' }}
                          >
                            {isSelected ? (
                              <View className="h-[18px] w-[18px] rounded-full bg-white" />
                            ) : null}
                          </View>
                        </View>

                        <View className="px-3 pb-4 pt-3">
                          <Text className="text-[16px] font-medium text-[#2B2B2B]" numberOfLines={1}>
                            {location.name}
                          </Text>
                          <Text className="mt-1 text-[14px] text-[#7A7A7A]" numberOfLines={1}>
                            Type ・ {location.type}
                          </Text>
                          <Text className="mt-1 text-[14px] text-[#7A7A7A]" numberOfLines={1}>
                            Location ・ {location.location || '—'}
                          </Text>
                          <Text className="mt-1 text-[14px] text-[#18A24B]" numberOfLines={1}>
                            {location.hours}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}

              {pickupError ? (
                <Text className="mt-3 text-[12px] text-[#DC2626]">{pickupError}</Text>
              ) : null}
            </View>
          </ScrollView>

          <KeyboardStickyFooter>
            <View className="border-t border-[#E5E5E5] bg-white px-6 pb-6 pt-5">
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleConfirmPickupLocation}
                className="rounded-full bg-[#6E6E6E] py-4"
              >
                <Text className="text-center text-[15px] font-semibold text-white">
                  Confirm pickup location
                </Text>
              </TouchableOpacity>
            </View>
          </KeyboardStickyFooter>
        </View>
      </View>
    </Screen>
  );
};

export default GiftOrderPickupLocation;
