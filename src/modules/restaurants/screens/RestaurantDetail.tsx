import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Platform, Text, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { userCommonInformationSelector, userSelector } from '../../../store/auth/userSelectors';
import { modalInitialState, showModal } from '../../../store/modal/modalSlice';
import Spinner from 'react-native-loading-spinner-overlay';
import RestaurantHeader from '../components/RastaurantsHeader';
import Overview from './Overview';
import Menu from './Menu';
import Reviews from './Reviews';
import Header from '../../../components/Header/Header';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { Restaurant } from '../types';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import Icons from '../../../components/Icons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import PastOrder from '../../moments/components/PastOrderSheet';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useCurrentUserProfileQuery } from '../../../services/auth/auth.query';
import {
  useBookmarkRestaurantMutation,
  useCheckRestaurantVisitStatusMutation,
  useLikeRestaurantMutation,
} from '../../../services/restaurants/restaurants.mutation';
import { useRestaurantDetailQuery } from '../../../services/restaurants/restaurants.query';
import { getReviewErrorMessage } from '../../../services/client/error';

const RestaurentDetail = ({ route, navigation }: any) => {
  const { data: userData } = useCurrentUserProfileQuery();
  const initialRestaurant: Restaurant | undefined = route?.params?.item;
  const shopId: string | undefined = route?.params?.shopId ?? initialRestaurant?._id;
  const { data: restaurantResponse, isLoading: isRestaurantLoading } = useRestaurantDetailQuery({
    shopId,
    enabled: !!shopId,
  });
  const restaurantData: Restaurant | undefined = useMemo(() => {
    const payload = restaurantResponse?.data ?? restaurantResponse?.shop ?? restaurantResponse;
    return (payload as Restaurant) ?? initialRestaurant;
  }, [restaurantResponse, initialRestaurant]);
  const businessLink: boolean = route?.params?.businessLink;
  const businessUnLink: boolean = route?.params?.businessUnLink;
  const { singleUser = false } = route?.params;
  const { user } = useSelector(userSelector);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [spinner, setSpinner] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isPastOrder, setIsPastOrder] = useState(false);
  const activeY = useSharedValue(0);
  const { top, bottom: safeBottom } = useSafeAreaInsets();
  const [index, setIndex] = useState(route?.params?.index ?? 0);
  const invitedBy =
    !user?.invitedBy || typeof user.invitedBy === 'string'
      ? ''
      : 'user' in user.invitedBy
      ? user.invitedBy.user.userName
      : user.invitedBy.userName;
  const { username, joinedMonthAndYear } = useSelector(userCommonInformationSelector);
  const bookmarkRestaurant = useBookmarkRestaurantMutation();
  const { mutate: likeRestaurant } = useLikeRestaurantMutation();
  const { mutate: getVisitStatus, isPending: getVisitStatusLoading } =
    useCheckRestaurantVisitStatusMutation();
  const { cardItems, totalCardItemPrice } = useSelector((state: any) => state.retaurantDatail);
  const isCurrentUser = route.params?.isCurrentUser ?? true;
  console.log(route.params, 'jofjeofioh');
  const avatar =
    typeof restaurantData?.coverImage === 'string'
      ? restaurantData.coverImage
      : getImageLink(restaurantData?.coverImage?.mediaId);

  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ['30%', '50%'], []);

  const handleOpenBottomSheet = useCallback(() => {
    bottomSheetModalRef.current?.present();
  }, []);

  const handleCloseBottomSheet = useCallback(() => {
    bottomSheetModalRef.current?.dismiss();
  }, []);

  const dispatch = useDispatch();

  useEffect(() => {
    if (restaurantData?.likes && user?._id) {
      setIsLiked(restaurantData.likes.includes(user._id));
    }
  }, [restaurantData?.likes, user?._id]);

  const closeModal = () => {
    dispatch(showModal(modalInitialState));
  };

  const lat = restaurantData?.location?.coordinates?.[1] ?? 0;
  const lng = restaurantData?.location?.coordinates?.[0] ?? 0;

  const scheme = Platform.select({ ios: 'maps://0,0?q=', android: 'geo:0,0?q=' });
  const latLng = `${lat},${lng}`;
  const label = 'Custom Label';
  const url = Platform.select({
    ios: `${scheme}${label}@${latLng}`,
    android: `${scheme}${latLng}(${label})`,
  });

  const onPressTabItem = (value: number) => () => {
    setIndex(value);
  };

  const scrollHandler = useAnimatedScrollHandler(event => {
    activeY.value = event.contentOffset.y <= 0 ? 0 : event.contentOffset.y;
  });

  const onPressBookmark = () => {
    if (!restaurantData || bookmarkRestaurant.isLoading) return;
    bookmarkRestaurant.mutate(restaurantData._id, {
      onSuccess: () => {
        setIsBookmarked(prev => !prev);
      },
      onError: err => {
        console.log('🚀 ~ onPressBookmark ~ err:', err);
      },
    });
  };

  const onPressLike = () => {
    if (!restaurantData) return;
    likeRestaurant(restaurantData._id, {
      onSuccess: () => {
        setIsLiked(prev => !prev);
      },
      onError: err => {
        console.log('🚀 ~ onPressBookmark ~ err:', err);
      },
    });
  };

  useEffect(() => {
    if (
      restaurantData?._id &&
      userData?.data.user?.bookmarkedCartpoShops?.includes(restaurantData._id)
    )
      setIsBookmarked(true);
  }, [userData, restaurantData?._id]);

  if (!restaurantData) {
    return (
      <BottomSheetModalProvider>
        <View className="flex-1 bg-white">
          <Spinner
            visible={isRestaurantLoading || spinner}
            textContent={'Loading...'}
            textStyle={{ color: 'white' }}
          />
          <View style={{ position: 'absolute', top: 0, left: 30 }}>
            <Header backIconColor="#FFFF" showBackIcon />
          </View>
        </View>
      </BottomSheetModalProvider>
    );
  }

  const RenderedComponent =
    [
      <Overview
        data={restaurantData}
        key={0}
        singleUser={singleUser}
        businessLink={businessLink}
        businessUnLink={businessUnLink}
      />,
      <Menu id={restaurantData._id} key={1} cartBarVisible={cardItems?.length > 0} />,
      <Reviews id={restaurantData._id} key={2} />,
    ]?.[index] || [];

  const shareData = [
    {
      id: '1',
      name: 'whatsapp',
      color: '#0AC332',
      displayName: 'Whatsapp',
    },
    {
      id: '1',
      name: 'instagram',
      color: '#FF000F',
      displayName: 'Instagram',
    },
    {
      id: '1',
      name: 'snapchat',
      color: '#D8C305',
      displayName: 'Snapchat',
    },
    {
      id: '1',
      name: 'facebook-square',
      color: '#0468E5',
      displayName: 'Facebook',
    },
  ];

  return (
    <BottomSheetModalProvider>
      <View className="flex-1 bg-white">
        <Spinner visible={spinner} textContent={'Loading...'} textStyle={{ color: 'white' }} />
        <View style={{ position: 'absolute', top: 0, left: 30 }}>
          <Header backIconColor="#FFFF" showBackIcon />
        </View>

        <Animated.FlatList
          numColumns={3}
          data={[RenderedComponent]}
          onScroll={scrollHandler}
          stickyHeaderIndices={[0]}
          ListFooterComponent={<View className="h-10 bg-white" />}
          nestedScrollEnabled={false}
          className={'flex-1'}
          renderItem={({ item }) => item}
          ListHeaderComponent={
            <RestaurantHeader
              restaurantData={restaurantData}
              isLiked={isLiked}
              isBookmarked={isBookmarked}
              onPressBookmark={onPressBookmark}
              onPressLike={onPressLike}
              top={top}
              isCurrentUser={isCurrentUser}
              avatar={avatar}
              activeY={activeY}
              username={restaurantData?.name}
              activeIndex={index}
              key={'restaurantHeader'}
              invitedBy={invitedBy ?? ''}
              monthAndYear={joinedMonthAndYear}
              onPressTabItem={onPressTabItem}
              handleOpenBottomSheet={handleOpenBottomSheet}
              onPressReview={() => {
                // navigation.navigate('AddReview', { restaurantId: restaurantData._id });

                // return;
                if (getVisitStatusLoading) return;

                setSpinner(true);
                getVisitStatus(restaurantData._id, {
                  onSuccess: res => {
                    setSpinner(false);
                    // navigation.navigate('AddReview', { restaurantId: restaurantData._id });
                    setIsPastOrder(true);
                    console.log('🚀 ~ RestaurentDetail ~ res1:', res);
                  },
                  onError: err => {
                    console.log('🚀 ~ RestaurentDetail ~ err1:', err);
                    setSpinner(false);
                    dispatch(
                      showModal({
                        visible: true,
                        text1: 'Review not allowed',
                        text2: getReviewErrorMessage(
                          err,
                          'You need to have purchased from this restaurant in order to review it.'
                        ),
                        buttonText: 'Close',
                        buttonCallback: closeModal,
                        closeModal: closeModal,
                      })
                    );
                  },
                });
              }}
              onPressDirection={() => url && Linking.openURL(url)}
              onPressContact={() =>
                restaurantData?.phone && Linking.openURL(`tel:+${restaurantData.phone}`)
              }
            />
          }
        />
        <View style={{ paddingHorizontal: 8 }}>
          <BottomSheetModal
            ref={bottomSheetModalRef}
            snapPoints={snapPoints}
            handleIndicatorStyle={{ display: 'none' }}
            backgroundStyle={{ backgroundColor: '#fff', borderRadius: 12 }}
          >
            <View style={{}}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: 20,
                  paddingBottom: 20,
                }}
              >
                <View />
                <Text style={{ fontSize: 16, fontWeight: '600', color: 'black' }}>Share to</Text>
                <TouchableOpacity onPress={handleCloseBottomSheet}>
                  <Icons.CrossIcon height={20} />
                </TouchableOpacity>
              </View>
              <View className="flex-row items-center flex-wrap justify-between px-[24px] h-full">
                {shareData.map((item, index) => {
                  return (
                    <TouchableOpacity className="ml-[15px] mt-[24px] items-center ">
                      <FontAwesome name={item.name} color={item.color} size={40} />
                      <Text className="text-[12px] font-Regular leading-[23] text-black">
                        {item?.displayName}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </BottomSheetModal>
        </View>
        <PastOrder
          isPastOrder={isPastOrder}
          setIsPastOrder={setIsPastOrder}
          restaurantData={restaurantData}
        />
        {cardItems?.length > 0 && index === 1 && (
          <View
            style={{
              position: 'absolute',
              left: 23,
              right: 23,
              bottom: safeBottom + 16,
              height: 69,
              paddingHorizontal: 18, // was 39 (too much on small widths)
              justifyContent: 'center',
              borderRadius: 100,
              backgroundColor: '#fff',
              borderWidth: 1,
              borderColor: '#000',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.2,
              shadowRadius: 1.41,
              elevation: 5,
              zIndex: 999,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {/* LEFT (take remaining space) */}
              <View
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  minWidth: 0, // IMPORTANT for text truncation in flex row
                }}
              >
                <View
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    backgroundColor: '#ECECEC',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 8,
                  }}
                >
                  <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                    <Ionicons name="lock-closed-outline" size={20} />
                    <Text
                      style={{
                        position: 'absolute',
                        fontSize: 8,
                        color: '#000',
                        paddingTop: 6,
                        fontWeight: '900',
                      }}
                    >
                      {cardItems?.length ?? 0}
                    </Text>
                  </View>
                </View>
                <Text
                  numberOfLines={1}
                  style={{
                    color: '#000',
                    fontSize: 16,
                    lineHeight: 20,
                    fontWeight: '500',
                    marginRight: 10,
                  }}
                >
                  Total
                </Text>

                <Text
                  numberOfLines={1}
                  style={{
                    color: '#D80B0B',
                    fontSize: 15,
                    lineHeight: 20,
                    fontWeight: '700',
                    flexShrink: 1, // allow price to shrink/truncate before disappearing
                  }}
                >
                  {`${totalCardItemPrice ?? 0} NGN`}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('CheckoutScreen')}
                style={{
                  flexShrink: 0,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#000',
                  paddingHorizontal: 18,
                  paddingVertical: 10,
                  borderRadius: 33,
                  marginLeft: 12,
                }}
              >
                <Text style={{ color: '#fff', fontSize: 13, fontWeight: '900', marginRight: 4 }}>
                  Checkout
                </Text>
                <MaterialIcons name="keyboard-arrow-right" color="#fff" size={20} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </BottomSheetModalProvider>
  );
};

export default RestaurentDetail;
