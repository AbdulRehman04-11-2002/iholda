import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Linking,
  Platform,
  Share,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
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
import PastOrder from '../../moments/components/PastOrderSheet';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useCurrentUserProfileQuery } from '../../../services/auth/auth.query';
import type { RootState } from '../../../store/store';
import {
  useBookmarkRestaurantMutation,
  useCheckRestaurantVisitStatusMutation,
  useLikeRestaurantMutation,
} from '../../../services/restaurants/restaurants.mutation';
import { useRestaurantDetailQuery } from '../../../services/restaurants/restaurants.query';
import { getReviewErrorMessage } from '../../../services/client/error';
import { createRestaurantAppLink, createRestaurantShareMessage } from '../../../utils/deepLinks';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import { SearchingSvg } from '../../../components/Loader';
import Screen from '../../../components/Screen';
import { useCurrencyDisplay } from '../../../hooks/useCurrencyDisplay';

const RestaurentDetail = ({ route, navigation }: any) => {
  const { width: screenWidth } = useWindowDimensions();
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
  console.log(restaurantData, 'restaurantData');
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
  const stateIllustrationWidth = Math.max(220, Math.min(screenWidth - 48, 300));
  const bookmarkRestaurant = useBookmarkRestaurantMutation();
  const { mutate: likeRestaurant } = useLikeRestaurantMutation();
  const { mutate: getVisitStatus, isPending: getVisitStatusLoading } =
    useCheckRestaurantVisitStatusMutation();
  const { items: shoppingItems } = useSelector((state: RootState) => state.shoppingSlice);
  const { formatAmount } = useCurrencyDisplay();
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

  const shareRestaurantExternally = useCallback(async () => {
    if (!restaurantData?._id) return;
    try {
      const appLink = createRestaurantAppLink(restaurantData._id);
      const result = await Share.share({
        message: createRestaurantShareMessage({
          shopId: restaurantData._id,
          restaurantName: restaurantData?.name,
        }),
        url: appLink,
        title: restaurantData?.name
          ? `Check out ${restaurantData.name}`
          : 'Check out this restaurant',
      });
      
      // Handle the result properly
      if (result.action === Share.sharedAction || result.action === Share.dismissedAction) {
        handleCloseBottomSheet();
      }
    } catch (error: any) {
      if (error?.message && !error.message.includes('User did not share')) {
        console.error('Failed to share restaurant:', error);
      }
      handleCloseBottomSheet();
    }
  }, [handleCloseBottomSheet, restaurantData?._id, restaurantData?.name]);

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
        <Screen
          background="white"
          topInset="none"
          statusBarStyle="light-content"
          statusBarBackgroundColor="transparent"
        >
          <View style={{ position: 'absolute', top: top + 8, left: 30 }}>
            <Header backIconColor="#FFFF" showBackIcon />
          </View>
          <View className="flex-1 items-center justify-center" style={{ paddingBottom: 72 }}>
            {isRestaurantLoading ? (
              <SearchingSvg width={stateIllustrationWidth} label="Loading restaurant..." />
            ) : (
              <NoItemsFoundSvg width={stateIllustrationWidth} label="Restaurant not found" />
            )}
          </View>
        </Screen>
      </BottomSheetModalProvider>
    );
  }

  const currentRestaurantId = restaurantData._id;
  const restaurantCartItems = shoppingItems.filter(item => {
    if (!item.selected) return false;
    const itemShopId =
      typeof item.shopId === 'string'
        ? item.shopId
        : typeof (item as any)?.shop === 'string'
        ? (item as any).shop
        : undefined;
    return itemShopId === currentRestaurantId;
  });
  const restaurantCartQuantity = restaurantCartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const restaurantCartTotal = restaurantCartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const RenderedComponent =
    [
      <Overview
        data={restaurantData}
        key={0}
        singleUser={singleUser}
        businessLink={businessLink}
        businessUnLink={businessUnLink}
      />,
      <Menu id={restaurantData._id} key={1} cartBarVisible={restaurantCartQuantity > 0} />,
      <Reviews id={restaurantData._id} key={2} />,
    ]?.[index] || [];

  return (
    <BottomSheetModalProvider>
      <Screen
        background="white"
        topInset="none"
        statusBarStyle="light-content"
        statusBarBackgroundColor="transparent"
      >
        <Spinner visible={spinner} textContent={'Loading...'} textStyle={{ color: 'white' }} />
        <View style={{ position: 'absolute', top: top + 8, left: 30 }}>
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
              onPressShare={shareRestaurantExternally}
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
        <PastOrder
          isPastOrder={isPastOrder}
          setIsPastOrder={setIsPastOrder}
          restaurantData={restaurantData}
        />
        {restaurantCartQuantity > 0 && index === 1 && (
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
                      {restaurantCartQuantity}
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
                  {formatAmount(restaurantCartTotal, 'USD')}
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
      </Screen>
    </BottomSheetModalProvider>
  );
};

export default RestaurentDetail;
