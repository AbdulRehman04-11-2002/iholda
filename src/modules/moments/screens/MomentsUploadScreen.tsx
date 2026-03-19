import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { SlideInLeft } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, StackActions, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import { text } from '../../../theme/text';
import { units, width } from '../../../utils/helpers';
import Geolocation from 'react-native-geolocation-service';
import { MatchedUserType } from '../../../types/MomentsTypes';
import { useEffect, useState } from 'react';
import { Restaurant } from '../../../modules/restaurants/types';
import { locationPermission } from '../../../utils/permissions';
import { useCurrentUserProfileQuery } from '../../../services/auth/auth.query';
import { useNearbyRestaurantsQuery } from '../../../services/restaurants/restaurants.query';
import Screen from '../../../components/Screen';
import NearbyRestaurantNotFound from '../../../../assets/svg/NearbyRestaurantNotFound.svg';

const MomentsUploadScreen = ({ route }: { route?: { params: MatchedUserType } }) => {
  const [moments, setMoments] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const { top, bottom } = useSafeAreaInsets();

  const matchedUser = route?.params;

  const getLocation = async () => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        position => {
          resolve(position.coords);
        },
        error => {
          console.log(error.code, error.message);
          reject(error);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    });
  };

  async function requestLocationPermission() {
    await locationPermission();
  }

  const { data } = useCurrentUserProfileQuery();
  const { dispatch, reset } = useNavigation<NavigationProp<any>>();

  const navigateToRoot = () => {
    dispatch(StackActions.popToTop);
  };

  const onPressRestaurant = (e: Restaurant) => {
    // RestaurentDetail
    reset({
      index: 1,
      routes: [{ name: 'BottomTabs' }, { name: 'RestaurentDetail', params: { item: e } }],
    });
  };

  useEffect(() => {
    setIsLoading(true);
    requestLocationPermission().then(() => {
      getLocation().then(coords => {
        setCoords({ latitude: coords.latitude, longitude: coords.longitude });
      });
    });
  }, []);

  const nearbyRestaurantsQuery = useNearbyRestaurantsQuery({
    latitude: coords?.latitude,
    longitude: coords?.longitude,
    enabled: !!coords?.latitude && !!coords?.longitude,
  });

  useEffect(() => {
    const shops = nearbyRestaurantsQuery.data?.data?.cartpoShops ?? [];
    setMoments(shops);
    if (nearbyRestaurantsQuery.isFetched) setIsLoading(false);
  }, [nearbyRestaurantsQuery.data, nearbyRestaurantsQuery.isFetched]);

  return (
    <Screen statusBarStyle="dark-content">
      <ScrollView
        className="bg-black px-7 pb-6 flex-1"
        contentContainerStyle={{
          paddingTop: top + 16,
          paddingBottom: bottom === 0 ? 16 : bottom,
        }}
      >
        <Text
          className={text({
            type: 'b44',
            class: 'text-white-o-70 text-center px-10 mb-3',
          })}
        >
          All Done!
        </Text>
        <Text
          className={text({
            type: 'r16',
            class: 'text-white text-center px-10 mb-3',
          })}
        >
          You met {matchedUser?.user.userName} in person{' '}
          {!matchedUser?.metBefore ? 'for the first time' : ''}.
        </Text>
        <View className="flex-row self-center mb-2 mt-4">
          <View className="overflow-hidden border-white rounded-2xl border-4  -rotate-30 ">
            <Image source={{ uri: data?.data?.user.photo }} className="w-16 h-16" />
          </View>
          <View className="overflow-hidden border-white  rounded-2xl border-4 -left-8 top-2 rotate-30">
            <Image source={{ uri: matchedUser?.user_profile_image.image }} className="w-16 h-16" />
          </View>
        </View>
        <View className="h-3 bg-white rounded-full overflow-hidden  my-8 mx-10">
          <Animated.View
            entering={SlideInLeft}
            style={{ width: '100%' }}
            className="h-3 bg-yellowishOrange"
          />
        </View>
        <Text className={text({ class: 'text-white text-center mb-4' })}>
          To celebrate your meet up, visit any nearby restaurants or shop to get a massive discount
          on iHolda.
        </Text>
        <View>
          {isLoading && <ActivityIndicator />}
          {!isLoading && moments.length === 0 ? (
            <View style={styles.emptyState}>
              <NearbyRestaurantNotFound />
            </View>
          ) : (
            <FlatList
              horizontal
              data={moments || []}
              contentContainerStyle={styles.contentContainer}
              keyExtractor={item => item?._id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => onPressRestaurant(item)}
                  style={{ width: width / 2.1, marginRight: 15 }}
                >
                  <View style={styles.imageWrap}>
                    <View
                      style={styles.image}
                      className="rounded-3xl overflow-hidden border-4 border-white/10"
                    >
                      <Image
                        resizeMode="cover"
                        className="w-full h-full"
                        source={{ uri: item?.coverImage }}
                      />
                    </View>
                    {typeof item?.eligibleDiscount === 'number' && (
                      <View style={styles.discountBadge}>
                        <Text style={styles.discountText}>{item.eligibleDiscount}% OFF</Text>
                      </View>
                    )}
                  </View>
                  <View className="flex-row justify-between px-2">
                    <Text
                      style={{ width: '70%' }}
                      className={text({ type: 'r16', class: 'text-white' })}
                    >
                      {item?.name}
                    </Text>
                    <Text className={text({ type: 'b16', class: 'text-white' })}>
                      {item?.averageRating?.toFixed(0)}.0
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          )}
        </View>
        <Button
          title="Close"
          type="borderedSolid"
          onPress={navigateToRoot}
          customContainer="self-center px-10 mt-16"
        />
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  contentContainer: { paddingLeft: units.vw * 12 },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  imageWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  image: { height: units.vh * 30, width: '100%' },
  discountBadge: {
    position: 'absolute',
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: '#FFE000',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  discountText: {
    color: '#000',
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
});

export default MomentsUploadScreen;
