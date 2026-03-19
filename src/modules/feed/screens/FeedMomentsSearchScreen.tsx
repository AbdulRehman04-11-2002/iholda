import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { NavigationProp, useIsFocused, useNavigation, useRoute } from '@react-navigation/native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Icons from '../../../components/Icons';
import { useAppNavigation } from '../../../hooks/useAppNavigation';

import { FeedStackParamList } from '../FeedStackNavigator';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import useDebouncedValue from '../../../hooks/useDebounce';
import UserItem from '../components/Search/UserItem';
import SearchVideo from '../components/Search/SearchVideo';
import SearchRestaurant from '../components/Search/SearchRestaurant';
import SearchLivestream from '../components/Search/SearchLivestream';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import { useQueryClient } from '@tanstack/react-query';
import colors from '../../../theme/colors';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { SearchShopping } from '../components/Search/SearchShopping';
import Icon from 'react-native-vector-icons/SimpleLineIcons';
import ProductCategories from '../components/ProductCategories';
import { useMetSearchAllInfiniteQuery } from '../../../services/met/met.query';
import { useAgoraTokenMutation } from '../../../services/golive/golive.mutation';
import {
  setChannelName,
  setStreamRole,
  setStreamToken,
  setStreamType,
} from '../../../store/golive';
import Geolocation from 'react-native-geolocation-service';
import { locationPermission } from '../../../utils/permissions';
import { useNearbyRestaurantsQuery } from '../../../services/restaurants/restaurants.query';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import { SearchingSvg } from '../../../components/Loader';
import { toast } from 'sonner-native';
import BagIcon from '../../../../assets/Bag.svg';
import Screen from '../../../components/Screen';
type Categories =
  | { slug: 'all'; name: 'All' }
  | { slug: 'video'; name: 'Videos' }
  | { slug: 'restaurant'; name: 'Restaurant' }
  | { slug: 'shopping'; name: 'Shopping' }
  | { slug: 'user'; name: 'People' }
  | { slug: 'livestreams'; name: 'Live' };

const categories: Categories[] = [
  { slug: 'all', name: 'All' },
  { slug: 'user', name: 'People' },
  { slug: 'video', name: 'Videos' },
  { slug: 'livestreams', name: 'Live' },
  { slug: 'shopping', name: 'Shopping' },
  { slug: 'restaurant', name: 'Restaurant' },
];

const SWIPE_TAB_THRESHOLD = 48;

const shuffleArray = (array: any[]) => {
  let m = array.length,
    t,
    i;

  while (m) {
    i = Math.floor(Math.random() * m--);

    t = array[m];
    array[m] = array[i];
    array[i] = t;
  }

  return array;
};

const restaurantCategory = categories.find(c => c.slug === 'restaurant')!;
const shoppingCategory = categories.find(c => c.slug === 'shopping')!;

const getInitialSearchType = (initialTab?: string): Categories => {
  if (initialTab === 'all') return categories[0];
  if (initialTab === 'restaurant') return restaurantCategory;
  if (initialTab === 'shopping') return shoppingCategory;
  return categories[0];
};

const normalizeInitialSearch = (value?: string) => (value ? value.trim() : '');

const FeedMomentsSearchScreen = () => {
  const navigation: any = useNavigation();
  const { width: screenWidth } = useWindowDimensions();
  const route = useRoute();
  const params = route.params as { initialTab?: string; initialSearch?: string } | undefined;
  const dispatch = useDispatch();
  const [searchType, setSearchType] = useState<Categories>(
    getInitialSearchType(params?.initialTab)
  );
  const [searchTxt, setSearchTxt] = useState(normalizeInitialSearch(params?.initialSearch));
  const [refreshing, setRefreshing] = useState(false);
  const [shuffledData, setShuffledData] = useState<any[]>([]);
  const [topUsers, setTopUsers] = useState<any[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isTabLoading, setIsTabLoading] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const queryClient = useQueryClient();
  const { navigate }: any = useAppNavigation<NavigationProp<FeedStackParamList>>();
  const { user } = useSelector(userSelector);
  const debouncedSearchTerm = useDebouncedValue(searchTxt, 200);
  const normalizedSearchTermForApi = (debouncedSearchTerm ?? '').trim().replace(/^#+/, '');
  const [modalVisible, setModalVisible] = useState(false);
  const isFocused = useIsFocused();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>('');
  const emptyStateWidth = Math.max(220, Math.min(screenWidth - 48, 300));
  const isMe = (id: string) => id === user?._id;
  const isRestaurantTab = searchType.slug === 'restaurant';
  const agoraTokenMutation = useAgoraTokenMutation();
  const pendingTabAnimationDirectionRef = useRef(1);
  const tabTransitionProgress = useSharedValue(1);
  const tabTransitionDirection = useSharedValue(1);
  const activeTabIndex = useMemo(
    () => Math.max(0, categories.findIndex(category => category.slug === searchType.slug)),
    [searchType.slug]
  );

  useEffect(() => {
    if (!params) return;
    if (params.initialTab || params.initialSearch !== undefined) {
      setSearchType(getInitialSearchType(params.initialTab));
    }
    if (typeof params.initialSearch === 'string') {
      setSearchTxt(normalizeInitialSearch(params.initialSearch));
    }
  }, [params?.initialTab, params?.initialSearch]);

  const isUserItem = (item: any) =>
    item &&
    item._id &&
    (item.userName !== undefined || item.firstName !== undefined) &&
    !item.post &&
    !item.merchant &&
    !item.brand &&
    !item.categoryDetails &&
    item.metPeopleCount !== undefined;

  const getUserDisplayName = (item: any) => {
    if (!item) return '';
    if (item.userName) return item.userName;
    return `${item.firstName || ''} ${item.lastName || ''}`.trim();
  };

  const isRenderableUser = (item: any) =>
    isUserItem(item) && !isMe(item._id) && !!getUserDisplayName(item);

  function makePairs(arr: any) {
    if (!arr || !Array.isArray(arr)) return [];

    let pairs = [];
    for (let i = 0; i < arr.length; i += 2) {
      if (i + 1 < arr.length) {
        pairs.push([arr[i], arr[i + 1]]);
      } else {
        pairs.push([arr[i]]);
      }
    }
    return pairs;
  }

  const handleCategorySelect = (categoryId: string | null) => {
    setSelectedCategoryId(categoryId);
  };

  const setTabByIndex = (nextIndex: number, explicitDirection?: number) => {
    const boundedIndex = Math.max(0, Math.min(nextIndex, categories.length - 1));
    const nextTab = categories[boundedIndex];
    if (!nextTab || nextTab.slug === searchType.slug) return;
    const computedDirection = explicitDirection ?? (Math.sign(boundedIndex - activeTabIndex) || 1);
    pendingTabAnimationDirectionRef.current = computedDirection;
    setIsTabLoading(!data || isDataEmpty());
    setSearchType(nextTab);
  };

  const handleTabSwipe = (translationX: number, velocityX: number) => {
    const isStrongSwipe = Math.abs(translationX) >= SWIPE_TAB_THRESHOLD || Math.abs(velocityX) > 700;
    if (!isStrongSwipe) return;

    if (translationX < 0) {
      setTabByIndex(activeTabIndex + 1, 1);
      return;
    }

    if (translationX > 0) {
      setTabByIndex(activeTabIndex - 1, -1);
    }
  };

  const tabSwipeGesture = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .failOffsetY([-16, 16])
    .onFinalize(event => {
      runOnJS(handleTabSwipe)(event.translationX, event.velocityX);
    });

  useEffect(() => {
    tabTransitionDirection.value = pendingTabAnimationDirectionRef.current || 1;
    tabTransitionProgress.value = 0;
    tabTransitionProgress.value = withTiming(1, { duration: 220 });
  }, [searchType.slug, tabTransitionDirection, tabTransitionProgress]);

  const tabContentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: 0.88 + tabTransitionProgress.value * 0.12,
    transform: [
      {
        translateX: (1 - tabTransitionProgress.value) * tabTransitionDirection.value * 22,
      },
    ],
  }));

  const isViewerLive = async (item: any, role = 'subscriber') => {
    const channelName = item?.channelName;
    const streamType = item?.streamType;
    const streamToken = item?.streamToken;

    if (!channelName) {
      toast.error('Error', { description: 'Invalid channel information' });
      return;
    }

    try {
      if (streamToken) dispatch(setStreamToken(streamToken));
      dispatch(setChannelName(channelName));
      dispatch(setStreamRole(role));
      dispatch(setStreamType(streamType ?? 'casual'));

      const response: any = await agoraTokenMutation.mutateAsync({
        channelName,
        role,
        userId: user?._id,
      });

      const token = response?.data?.token;
      if (!token) {
        toast.error('Error', { description: 'Unable to join livestream' });
        return;
      }

      if (streamType === 'sell') {
        navigation.navigate('UnifiedLiveScreen', {
          mode: 'sell',
          isViewer: true,
          tokenOfAgora: token,
          source: 'feed',
        });
      } else {
        navigation.navigate('UnifiedLiveScreen', {
          mode: 'casual',
          isViewer: true,
          tokenOfAgora: token,
          source: 'feed',
        });
      }
    } catch (error) {
      toast.error('Error', { description: 'Unable to join livestream' });
    }
  };

  const limit = normalizedSearchTermForApi ? 10 : searchType.slug === 'user' ? 30 : 10;
  const { data, fetchNextPage, hasNextPage, refetch, isLoading, isFetchingNextPage } =
    useMetSearchAllInfiniteQuery({
      type: searchType.slug,
      search: normalizedSearchTermForApi,
      limit,
      productCategory: searchType.slug === 'shopping' ? selectedCategoryId || undefined : undefined,
      enabled: !isRestaurantTab,
    });

  useEffect(() => {
    if (!isRestaurantTab || coords) return;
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
  }, [isRestaurantTab, coords]);

  const nearbyRestaurantsQuery = useNearbyRestaurantsQuery({
    latitude: coords?.latitude,
    longitude: coords?.longitude,
    enabled: isRestaurantTab && !!coords?.latitude && !!coords?.longitude,
  });

  const restaurantSearchTerm = normalizedSearchTermForApi.toLowerCase();
  const filteredNearbyRestaurants = useMemo(() => {
    if (!isRestaurantTab) return [];
    if (!restaurantSearchTerm) return nearbyRestaurantsQuery.data?.data?.cartpoShops ?? [];
    const items = nearbyRestaurantsQuery.data?.data?.cartpoShops ?? [];
    return items.filter((shop: any) => {
      const name = String(shop?.name ?? '').toLowerCase();
      const address = String(shop?.address ?? '').toLowerCase();
      const description = String(shop?.description ?? '').toLowerCase();
      return (
        name.includes(restaurantSearchTerm) ||
        address.includes(restaurantSearchTerm) ||
        description.includes(restaurantSearchTerm)
      );
    });
  }, [isRestaurantTab, nearbyRestaurantsQuery.data, restaurantSearchTerm]);

  useEffect(() => {
    // Only refetch when search term or type changes, not on every render
    if (isRestaurantTab) return;
    if (debouncedSearchTerm !== undefined || searchType) {
      refetch().finally(() => setIsTabLoading(false));
    }
  }, [debouncedSearchTerm, searchType, isRestaurantTab]);

  useEffect(() => {
    if (!isRestaurantTab) return;
    if (isLocating || nearbyRestaurantsQuery.isFetching) return;
    setIsTabLoading(false);
  }, [isRestaurantTab, isLocating, nearbyRestaurantsQuery.isFetching]);

  useEffect(() => {
    // Only refetch when screen comes into focus, and avoid refetching if already loading
    if (!isFocused) return;
    if (isRestaurantTab) {
      if (!nearbyRestaurantsQuery.isFetching && !nearbyRestaurantsQuery.data && coords) {
        nearbyRestaurantsQuery.refetch();
      }
      return;
    }
    if (!isLoading && !isFetchingNextPage && !data) {
      refetch();
    }
  }, [
    isFocused,
    isRestaurantTab,
    isLoading,
    isFetchingNextPage,
    data,
    coords,
    nearbyRestaurantsQuery.isFetching,
    nearbyRestaurantsQuery.data,
    nearbyRestaurantsQuery.refetch,
    refetch,
  ]);

  useEffect(() => {
    if (data || (isRestaurantTab && nearbyRestaurantsQuery.isFetched)) {
      setInitialLoading(false);
    }

    if (searchType.slug === 'all' && data?.pages) {
      // Extract all data items from response
      const allData = data.pages
        .flatMap((page: any) => {
          if (!page || !page.data) return [];

          const users = page.data.users || [];
          const metUsers = page.data.metUsers || [];
          const posts = page.data.posts || [];
          const restaurants = page.data.restaurants || [];
          const shopping = page.data.shopping || [];
          const livestreams = page.data.livestreams || page.data.live || [];

          return [...users, ...metUsers, ...posts, ...restaurants, ...shopping, ...livestreams];
        })
        .filter(item => item != null);

      // Apply user detection criteria consistently and drop non-renderable users (e.g. current user or missing name)
      const users = allData.filter(isRenderableUser).slice(0, 5);

      // Extract non-user content
      const nonUsers = allData.filter(item => item && !isRenderableUser(item));

      // Set state with consistent data organization
      setTopUsers(users);
      // Only shuffle on initial load, not during refresh
      setShuffledData(nonUsers);
    }
  }, [data, searchType, isRestaurantTab, nearbyRestaurantsQuery.isFetched]);

  const renderItem = (item: any, index: number) => {
    if (!item) return null;

    // Better type detection with more specific checks
    const isUser = isUserItem(item) && !item.text; // Ensure posts don't get categorized as users

    const isRestaurant = item && (item.merchant || (item.name && item.averageRating !== undefined));

    const isShopping = item && item._id && item.category && (item.categoryDetails || item.brand);

    const isLiveStream =
      item &&
      !!item.channelName &&
      (item.streamType !== undefined || item.creator || item.createdBy) &&
      !item.post &&
      !item.media;

    const isPost =
      item &&
      (item.post ||
        item.text ||
        item.media ||
        (item.user && (item.visibility !== undefined || item.likeCount !== undefined)));

    // If it's a shopping item
    if (isShopping) {
      console.log(item, 'item');
      return (
        <SearchShopping
          item={item}
          onPress={() => {
            navigation.navigate('ProductDetailScreen', {
              itemId: item._id,
              previousScreen: 'FeedMomentsSearchScreen',
            });
          }}
        />
      );
    }

    if (isLiveStream) {
      return <SearchLivestream item={item} onPress={() => isViewerLive(item)} />;
    }

    // Better post data handling
    let post = null;
    let postUsers = null;

    if (isPost) {
      post = item.post ? item.post : item;
      if (item.user && !post.users) {
        post.users = [item.user];
      }
      post.metTitle = item.metTitle ? item.metTitle : item.text;
      postUsers = item.post ? item.users : [item.user];
    }

    // Generate a clean display name for users
    const displayName = isUser ? getUserDisplayName(item) : '';

    // Return appropriate component based on entity type
    if (isRestaurant) {
      const likeCount = item?.likeCount ?? (Array.isArray(item?.likes) ? item.likes.length : 0);
      const coverImage =
        typeof item?.coverImage === 'string'
          ? item.coverImage
          : Array.isArray(item?.photos) && typeof item.photos[0] === 'string'
          ? item.photos[0]
          : item?.coverImage;
      return (
        <SearchRestaurant
          name={item.name}
          averageRating={item.averageRating}
          likeCount={likeCount}
          mediaId={coverImage}
          onPress={() => {
            navigation.navigate('RestaurentDetail', { shopId: item._id });
          }}
          index={index}
        />
      );
    } else if (isUser) {
      // Skip rendering current user
      if (!isRenderableUser(item)) return null;

      return (
        <UserItem
          onPress={() => {
            dispatch(setOtherUserProfileId(item._id));
            navigate('OtherUserProfileMain');
          }}
          mediaId={item.photo?.mediaId}
          photo={item.photo}
          metPeopleCount={item.metPeopleCount || 0}
          userName={displayName}
          _id={item._id}
          isFollowed={item.isFollowed === true}
          index={index}
          refetch={refetch}
          searchResult={data ? data.pages.flatMap(page => page.data.users || []) : []}
          setSearchResult={refetch}
        />
      );
    } else if (isPost) {
      // Post data handled here
      return (
        <SearchVideo
          postMedia={post.media}
          postUsers={postUsers}
          post={post}
          navigation={navigation}
        />
      );
    }

    return null;
  };

  const renderEmptyComponent = () => {
    let message = '';
    switch (searchType.slug) {
      case 'user':
        message = 'No users found';
        break;
      case 'restaurant':
        message = 'No restaurants found';
        break;
      case 'video':
        message = 'No videos found';
        break;
      case 'shopping':
        message = 'No shopping items found';
        break;
      case 'livestreams':
        message = 'No livestreams found';
        break;
      default:
        message = 'No results found';
        break;
    }
    return (
      <View className="flex-1 items-center justify-center" style={{ paddingBottom: 72 }}>
        <NoItemsFoundSvg width={emptyStateWidth} label={message} />
      </View>
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      // Don't clear existing data to prevent UI jumps
      // Only refetch data
      if (isRestaurantTab) {
        await nearbyRestaurantsQuery.refetch();
      } else {
        const result = await refetch();
        if (searchType.slug === 'all' && result.data?.pages) {
          // Process the refreshed data with the same logic as initial load
          const allData = result.data.pages
            .flatMap((page: any) => {
              if (!page || !page.data) return [];

              const users = page.data.users || [];
              const metUsers = page.data.metUsers || [];
              const posts = page.data.posts || [];
              const restaurants = page.data.restaurants || [];
              const shopping = page.data.shopping || [];
              const livestreams = page.data.livestreams || page.data.live || [];

              return [...users, ...metUsers, ...posts, ...restaurants, ...shopping, ...livestreams];
            })
            .filter(item => item != null);

          // Use the exact same criteria for user detection
          const users = allData.filter(isRenderableUser).slice(0, 5);

          // Extract non-user content with the same criteria as initial load
          const nonUsers = allData.filter(item => item && !isRenderableUser(item));

          // Maintain the same data structure and order after refresh
          setTopUsers(users);
          // Don't shuffle again to maintain visual consistency
          setShuffledData(nonUsers);
        }
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onEndReached = () => {
    if (isRestaurantTab) return;
    if (hasNextPage) {
      fetchNextPage().then(newData => {
        const pages = newData?.data?.pages;
        if (searchType.slug === 'all' && pages?.length) {
          // Process only new pages to avoid re-processing existing data
          const newPages = pages.slice(-1);

          const newAllData = newPages
            .flatMap((page: any) => {
              if (!page || !page.data) return [];

              const users = page.data.users || [];
              const metUsers = page.data.metUsers || [];
              const posts = page.data.posts || [];
              const restaurants = page.data.restaurants || [];
              const shopping = page.data.shopping || [];
              const livestreams = page.data.livestreams || page.data.live || [];

              return [...users, ...metUsers, ...posts, ...restaurants, ...shopping, ...livestreams];
            })
            .filter((item: any) => item != null);

          // Apply the same user detection criteria
          const newUsers = newAllData.filter(isRenderableUser);

          // Extract non-user content using the same criteria
          const newNonUsers = newAllData.filter((item: any) => item && !isRenderableUser(item));

          // Update state while maintaining separation between users and content
          if (newUsers.length > 0) {
            setTopUsers(prevUsers => {
              // Only add new users not already in topUsers
              const uniqueNewUsers = newUsers.filter(
                (newUser: any) =>
                  !prevUsers.some((existingUser: any) => existingUser._id === newUser._id)
              );
              return [...prevUsers, ...uniqueNewUsers].slice(0, 10); // Limit to reasonable number
            });
          }

          // Append new content without reshuffling
          setShuffledData(prevData => {
            return [...prevData, ...newNonUsers];
          });
        }
      });
    }
  };

  const isDataEmpty = () => {
    if (isRestaurantTab) return filteredNearbyRestaurants.length === 0;
    if (!data || !data.pages || data.pages.length === 0) return true;

    switch (searchType.slug) {
      case 'user':
        return data.pages.every(page => !page.data.users || page.data.users.length === 0);
      case 'video':
        return data.pages.every(
          page =>
            (!page.data.posts || page.data.posts.length === 0) &&
            (!page.data.metUsers || page.data.metUsers.length === 0)
        );
      case 'livestreams':
        return data.pages.every(
          page =>
            (!page.data.livestreams || page.data.livestreams.length === 0) &&
            (!page.data.live || page.data.live.length === 0)
        );
      case 'shopping':
        return data.pages.every(page => !page.data.shopping || page.data.shopping.length === 0);
      default:
        return data.pages.every(
          page =>
            (!page.data.users || page.data.users.length === 0) &&
            (!page.data.metUsers || page.data.metUsers.length === 0) &&
            (!page.data.posts || page.data.posts.length === 0) &&
            (!page.data.restaurants || page.data.restaurants.length === 0) &&
            (!page.data.shopping || page.data.shopping.length === 0) &&
            (!page.data.livestreams || page.data.livestreams.length === 0) &&
            (!page.data.live || page.data.live.length === 0)
        );
    }
  };

  const getDataForCurrentTab = () => {
    if (isRestaurantTab)
      return makePairs(filteredNearbyRestaurants.filter((item: any) => item != null));
    if (!data || !data.pages) return [];

    // Function to normalize and validate data items
    const normalizeData = (items: any[]) => {
      if (!items || !Array.isArray(items)) return [];
      return items.filter((item: any) => item != null);
    };

    // Handle data based on selected tab
    if (searchType.slug === 'all') {
      // For 'all' tab, ensure we maintain the separation between users and content
      const validUsers = topUsers.filter(isRenderableUser);

      // For content, use shuffledData directly without re-shuffling
      const validContent = shuffledData.filter(item => item && !isRenderableUser(item));

      // First return all users individually, then return paired content
      // This maintains the structure where users are shown at the top, followed by other content
      return [...validUsers, ...makePairs(validContent)];
    } else if (searchType.slug === 'user') {
      return normalizeData(data.pages.flatMap((page: any) => page.data?.users || []));
    } else if (searchType.slug === 'shopping') {
      return makePairs(normalizeData(data.pages.flatMap((page: any) => page.data?.shopping || [])));
    } else if (searchType.slug === 'video') {
      const posts = normalizeData(data.pages.flatMap((page: any) => page.data?.posts || []));
      const metUsers = normalizeData(data.pages.flatMap((page: any) => page.data?.metUsers || []));
      return makePairs([...posts, ...metUsers]);
    } else if (searchType.slug === 'livestreams') {
      return makePairs(
        normalizeData(
          data.pages.flatMap((page: any) => page.data?.livestreams || page.data?.live || [])
        )
      );
    } else {
      return [];
    }
  };

  const shouldShowLoader = isRestaurantTab
    ? isTabLoading ||
      isLocating ||
      nearbyRestaurantsQuery.isLoading ||
      nearbyRestaurantsQuery.isFetching
    : initialLoading || isTabLoading || isLoading;
  const currentTabData = getDataForCurrentTab();
  const showInitialLoader = shouldShowLoader && currentTabData.length === 0;

  return (
    <Screen background="white" statusBarStyle="light-content">
      <View className="bg-white flex-1">
        <View className="py-[24px] px-[27px] relative flex-row items-center">
          <MaterialIcons
            name="arrow-back-ios"
            color="#000"
            size={24}
            onPress={() => navigation.navigate('FeedStack')}
          />
          <View className="w-[85%] flex-row items-center">
            <TouchableOpacity className="absolute left-3 top-1/2 -translate-y-1/2">
              <Icons.SearchIcon color="#979797" width="20" height="20" />
            </TouchableOpacity>
            <TextInput
              value={searchTxt}
              onChangeText={setSearchTxt}
              placeholder="Search..."
              style={{ color: 'black' }}
              className="rounded-[45px] border border-[#CECECE] w-full text-[#0000006b] text-[14px] pl-[45px] py-[8px] pr-[15px]"
              placeholderTextColor="#0000006b"
            />
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('ShopActivity')} className="px-2">
            <BagIcon width={30} height={30} />
          </TouchableOpacity>
        </View>

        <View className="flex-row">
          <FlatList
            data={categories}
            horizontal
            keyExtractor={e => e.slug}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item: c, index }) => (
              <TouchableOpacity
                onPress={() => {
                  if (searchType.slug === c.slug) return;
                  const direction = Math.sign(index - activeTabIndex) || 1;
                  setTabByIndex(index, direction);
                }}
                className={`${
                  searchType.slug === c.slug && 'border-[#000] border-b-[2px]'
                } px-[18px] py-[5px] flex-row items-center`}
              >
                {c?.name.toLocaleLowerCase() === 'live' && (
                  <View className="h-[8px] w-[8px] rounded-full bg-[#F13F59] mr-[4px]" />
                )}
                <Text
                  className={`text-[14.72px] ${
                    searchType.slug === c.slug
                      ? 'text-black font-bold'
                      : 'text-[#767676] font-Regular'
                  }`}
                >
                  {c.name}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
        <View className="w-full h-[1px] bg-[#707070]" />
        {searchType.slug === 'shopping' && (
          <ProductCategories
            onSelectCategory={handleCategorySelect}
            selectedCategoryId={selectedCategoryId}
          />
        )}
        <View style={{ height: 10 }} />

        <View className="flex-1">
          <GestureDetector gesture={tabSwipeGesture}>
            <Animated.View className="flex-1" style={tabContentAnimatedStyle}>
              {showInitialLoader ? (
                <View className="flex-1 items-center justify-center" style={{ paddingBottom: 72 }}>
                  <SearchingSvg width={emptyStateWidth} label="Searching..." />
                </View>
              ) : (
                <FlatList
                  contentContainerStyle={{
                    paddingBottom: 120,
                    flexGrow: currentTabData.length === 0 ? 1 : 0,
                  }}
                  data={currentTabData}
                  keyExtractor={(item, i) => item?._id || i.toString()}
                  renderItem={({ item, index }) => (
                    <View>
                      {Array.isArray(item) ? (
                        <View className="flex-row w-full justify-between">
                          {renderItem(item[0], index)}
                          {renderItem(item[1], index)}
                        </View>
                      ) : (
                        renderItem(item, index)
                      )}
                    </View>
                  )}
                  ListEmptyComponent={!showInitialLoader ? renderEmptyComponent() : null}
                  onEndReached={onEndReached}
                  onEndReachedThreshold={0.3}
                  ListFooterComponent={
                    !isRestaurantTab && isFetchingNextPage ? (
                      <ActivityIndicator size={28} color={colors.saffron} />
                    ) : null
                  }
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                />
              )}
            </Animated.View>
          </GestureDetector>
        </View>
      </View>
    </Screen>
  );
};

export default FeedMomentsSearchScreen;
