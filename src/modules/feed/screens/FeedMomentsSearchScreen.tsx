import React, { useState, useRef, useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  RefreshControl,
  Platform,
} from 'react-native';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Icons from '../../../components/Icons';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { text } from '../../../theme/text';

import { FeedStackParamList } from '../FeedStackNavigator';
import Api from '../../../services/Api';
import { useDispatch, useSelector } from 'react-redux';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import Ionicons2 from 'react-native-vector-icons/Ionicons';
import { setSelectedRestaurant } from '../../../store/restaurant/restaurantSlice';
import useDebouncedValue from '../../../hooks/useDebounce';
import UserItem from '../components/Search/UserItem';
import SearchVideo from '../components/Search/SearchVideo';
import SearchRestaurant from '../components/Search/SearchRestaurant';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import colors from '../../../theme/colors';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {SearchShopping} from '../components/Search/SearchShopping';
import ProductModal from '../components/Search/ProductModal';
import Icon from 'react-native-vector-icons/SimpleLineIcons';
import ProductCategories from '../components/ProductCategories';
type Categories =
  | { slug: 'all'; name: 'All' }
  | { slug: 'video'; name: 'Videos' }
  | { slug: 'restaurant'; name: 'Restaurant' }
  | { slug: 'shopping'; name: 'Shopping' }
  | { slug: 'user'; name: 'People' }
  | { slug: 'live'; name: 'Live' };

const categories: Categories[] = [
  { slug: 'all', name: 'All' },
  { slug: 'user', name: 'People' },
  { slug: 'video', name: 'Videos' },
  { slug: 'live', name: 'Live' },
  { slug: 'shopping', name: 'Shopping' },
  { slug: 'restaurant', name: 'Restaurant' },
];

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

const FeedMomentsSearchScreen = () => {
  const navigation: any = useNavigation();
  const dispatch = useDispatch();
  const [searchType, setSearchType] = useState<Categories>(categories[0]);
  const [searchTxt, setSearchTxt] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [shuffledData, setShuffledData] = useState<any[]>([]);
  const [topUsers, setTopUsers] = useState<any[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isTabLoading, setIsTabLoading] = useState(false);
  const queryClient = useQueryClient();
  const { navigate }: any = useAppNavigation<NavigationProp<FeedStackParamList>>();
  const { user } = useSelector(userSelector);
  const { token } = useSelector(tokensSelector);
  const debouncedSearchTerm = useDebouncedValue(searchTxt, 200);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const isFocused = useIsFocused();
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const isMe = (id: string) => id === user?._id;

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

  async function getData(url = '', signal: AbortSignal) {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        ...Api._getAuthorization(),
      },
      signal,
    });
    return { ...(await response.json()), status: response.status };
  }

  const handleCategorySelect = (categoryId:string) => {
    setSelectedCategoryId(categoryId);
    // Reset data when changing category
    queryClient.invalidateQueries(['searchResults', searchType, debouncedSearchTerm, selectedCategoryId]);
  };

  const fetchSearchResults = async ({ pageParam = 1 }) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
  
    const limit = searchTxt ? 10 : searchType.slug === 'user' ? 30 : 10;
  
    let url =
      Api.baseUrl +
      `met/all?type=${searchType.slug}&page=${pageParam}&limit=${limit}` +
      (searchTxt ? '&search=' + searchTxt.toLowerCase() : '');
    
    if (searchType.slug === 'shopping' && selectedCategoryId) {
      url += `&productCategory=${selectedCategoryId}`;
    }
    
    try {
      const res = await getData(url, abortController.signal);
      
      // Make sure we're accessing the correct data path
      const responseData = res.data || {};
      
      // Validate each data array to ensure it's either a valid array or an empty array
      responseData.users = Array.isArray(responseData.users) ? responseData.users : [];
      responseData.restaurants = Array.isArray(responseData.restaurants) ? responseData.restaurants : [];
      responseData.posts = Array.isArray(responseData.posts) ? responseData.posts : [];
      responseData.shopping = Array.isArray(responseData.shopping) ? responseData.shopping : [];
      responseData.metUsers = Array.isArray(responseData.metUsers) ? responseData.metUsers : [];
      responseData.live = Array.isArray(responseData.live) ? responseData.live : [];
      
      const isLastPage =
        responseData.users.length === 0 &&
        responseData.restaurants.length === 0 &&
        responseData.posts.length === 0 &&
        responseData.shopping.length === 0 &&
        responseData.metUsers.length === 0 &&
        responseData.live.length === 0;
         
      return {
        data: responseData,
        nextPage: isLastPage ? undefined : pageParam + 1,
        pageNumber: pageParam,
      };
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error("Error fetching search results:", error);
      }
      throw error;
    }
  };

  const { data, fetchNextPage, hasNextPage, refetch, isLoading, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['searchResults', searchType, debouncedSearchTerm, selectedCategoryId],
      queryFn: fetchSearchResults,
      initialPageParam: 1,
      getNextPageParam: (lastPage: any) => {
        // Return undefined (not false) when there's no next page to prevent infinite loops
        // React Query will stop fetching when undefined is returned
        return lastPage?.nextPage ?? undefined;
      },
    });

  useEffect(() => {
    // Only refetch when search term or type changes, not on every render
    if (debouncedSearchTerm !== undefined || searchType) {
      refetch().finally(() => setIsTabLoading(false));
    }
  }, [debouncedSearchTerm, searchType]);

  useEffect(() => {
    // Only refetch when screen comes into focus, and avoid refetching if already loading
    if (isFocused && !isLoading && !isFetchingNextPage && !data) {
      refetch();
    }
  }, [isFocused]);

  useEffect(() => {
    if (data) {
      setInitialLoading(false);
    }
    
    if (searchType.slug === 'all' && data?.pages) {
      // Extract all data items from response
      const allData = data.pages.flatMap(page => {
        if (!page || !page.data) return [];
        
        const users = page.data.users || [];
        const metUsers = page.data.metUsers || [];
        const posts = page.data.posts || [];
        const restaurants = page.data.restaurants || [];
        const shopping = page.data.shopping || [];
        
        return [...users, ...metUsers, ...posts, ...restaurants, ...shopping];
      }).filter(item => item != null);
      
      // Apply user detection criteria consistently
      const users = allData.filter(item => 
        item && 
        item._id && 
        (item.userName !== undefined || item.firstName !== undefined) && 
        !item.post && 
        !item.merchant && 
        !item.brand &&
        !item.categoryDetails && 
        item.metPeopleCount !== undefined
      ).slice(0, 5);
      
      // Extract non-user content
      const nonUsers = allData.filter(item => 
        item && 
        !users.some(user => user._id === item._id)
      );
  
      // Set state with consistent data organization
      setTopUsers(users);
      // Only shuffle on initial load, not during refresh
      setShuffledData(nonUsers);
    }
  }, [data, searchType]);


  const renderItem = (item: any, index: number) => {
    if (!item) return null;
  
    // Better type detection with more specific checks
    const isUser = item && 
      item._id && 
      (item.userName !== undefined || item.firstName !== undefined) && 
      !item.post && 
      !item.merchant && 
      !item.brand &&
      !item.categoryDetails && // Ensure shopping items don't get categorized as users
      !item.text; // Ensure posts don't get categorized as users
    
    const isRestaurant = item && 
      (item.merchant || (item.name && item.averageRating !== undefined));
    
    const isShopping = item && 
      item._id && 
      item.category && 
      (item.categoryDetails || item.brand);
    
    const isPost = item && 
      (item.post || item.text || item.media || 
       (item.user && (item.visibility !== undefined || item.likeCount !== undefined)));
  
    // If it's a shopping item
    if (isShopping) {
      console.log(item, 'item')
      return (
        <SearchShopping
          item={item}
          onPress={() => {
            navigation.navigate('ProductDetailScreen', { item, previousScreen: 'FeedMomentsSearchScreen' });
          }}
          setModalVisible={() => {
            setSelectedProduct(item);
            setModalVisible(true);
          }}
        />
      );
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
    const displayName = isUser ? 
      (item.userName || `${item.firstName || ''} ${item.lastName || ''}`.trim()) : 
      '';
    
    if (isUser && !displayName) return null;
    
    // Return appropriate component based on entity type
    if (isRestaurant) {
      return (
        <SearchRestaurant  
          name={item.name}
          averageRating={item.averageRating}
          likeCount={item.likeCount}
          mediaId={item.coverImage}
          onPress={() => {
            dispatch(setSelectedRestaurant(item));
            navigation.navigate('RestaurentDetail', { item });
          }}
          index={index}
        />
      );
    } else if (isUser) {
      // Skip rendering current user
      return isMe(item._id) ? null : (
        <UserItem
          onPress={() => {
            dispatch(setOtherUserProfileId(item._id));
            navigate('OtherUserProfileMain');
          }}
          mediaId={item.photo?.mediaId}
          metPeopleCount={item.metPeopleCount || 0}
          userName={displayName}
          _id={item._id}
          isFollowed={item.isFollowed === true}
          index={index}
          user={user}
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
      default:
        message = 'No results found';
        break;
    }
    return <Text className="text-center text-base text-black">{message}</Text>;
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      // Don't clear existing data to prevent UI jumps
      // Only refetch data
      const result = await refetch();
      
      if (searchType.slug === 'all' && result.data?.pages) {
        // Process the refreshed data with the same logic as initial load
        const allData = result.data.pages.flatMap(page => {
          if (!page || !page.data) return [];
          
          const users = page.data.users || [];
          const metUsers = page.data.metUsers || [];
          const posts = page.data.posts || [];
          const restaurants = page.data.restaurants || [];
          const shopping = page.data.shopping || [];
          
          return [...users, ...metUsers, ...posts, ...restaurants, ...shopping];
        }).filter(item => item != null);
        
        // Use the exact same criteria for user detection
        const users = allData.filter(item => 
          item && 
          item._id && 
          (item.userName !== undefined || item.firstName !== undefined) && 
          !item.post && 
          !item.merchant && 
          !item.brand &&
          !item.categoryDetails && 
          item.metPeopleCount !== undefined
        ).slice(0, 5);
        
        // Extract non-user content with the same criteria as initial load
        const nonUsers = allData.filter(item => 
          item && 
          !users.some(user => user._id === item._id)
        );
        
        // Maintain the same data structure and order after refresh
        setTopUsers(users);
        // Don't shuffle again to maintain visual consistency
        setShuffledData(nonUsers);
      }
    } catch (error) {
      console.error("Error refreshing data:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const onEndReached = () => {
    if (hasNextPage) {
      fetchNextPage().then(newData => {
        if (searchType.slug === 'all' && newData) {
          // Process only new pages to avoid re-processing existing data
          const newPages = newData.pages.slice(-1);
          
          const newAllData = newPages.flatMap(page => {
            if (!page || !page.data) return [];
            
            const users = page.data.users || [];
            const metUsers = page.data.metUsers || [];
            const posts = page.data.posts || [];
            const restaurants = page.data.restaurants || [];
            const shopping = page.data.shopping || [];
            
            return [...users, ...metUsers, ...posts, ...restaurants, ...shopping];
          }).filter(item => item != null);
          
          // Apply the same user detection criteria
          const newUsers = newAllData.filter(item => 
            item && 
            item._id && 
            (item.userName !== undefined || item.firstName !== undefined) && 
            !item.post && 
            !item.merchant && 
            !item.brand &&
            !item.categoryDetails && 
            item.metPeopleCount !== undefined
          );
          
          // Extract non-user content using the same criteria
          const newNonUsers = newAllData.filter(item => 
            item && 
            !newUsers.some(user => user._id === item._id) &&
            !topUsers.some(user => user._id === item._id)
          );
  
          // Update state while maintaining separation between users and content
          if (newUsers.length > 0) {
            setTopUsers(prevUsers => {
              // Only add new users not already in topUsers
              const uniqueNewUsers = newUsers.filter(
                newUser => !prevUsers.some(existingUser => existingUser._id === newUser._id)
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
    if (!data || !data.pages || data.pages.length === 0) return true;
    
    switch (searchType.slug) {
      case 'user':
        return data.pages.every(page => !page.data.users || page.data.users.length === 0);
      case 'restaurant':
        return data.pages.every(page => !page.data.restaurants || page.data.restaurants.length === 0);
      case 'video':
        return data.pages.every(
          page => (!page.data.posts || page.data.posts.length === 0) && 
                 (!page.data.metUsers || page.data.metUsers.length === 0)
        );
      case 'live':
        return data.pages.every(page => !page.data.live || page.data.live.length === 0);
      case 'shopping':
        return data.pages.every(page => !page.data.shopping || page.data.shopping.length === 0);
      default:
        return data.pages.every(
          page =>
            (!page.data.users || page.data.users.length === 0) &&
            (!page.data.metUsers || page.data.metUsers.length === 0) &&
            (!page.data.posts || page.data.posts.length === 0) &&
            (!page.data.restaurants || page.data.restaurants.length === 0) &&
            (!page.data.shopping || page.data.shopping.length === 0)
        );
    }
  };

  const getDataForCurrentTab = () => {
    if (!data || !data.pages) return [];
    
    // Function to normalize and validate data items
    const normalizeData = (items) => {
      if (!items || !Array.isArray(items)) return [];
      return items.filter(item => item != null);
    };
    
    // Handle data based on selected tab
    if (searchType.slug === 'all') {
      // For 'all' tab, ensure we maintain the separation between users and content
      const validUsers = [...topUsers].filter(user => user);
      
      // For content, use shuffledData directly without re-shuffling
      const validContent = shuffledData.filter(item => item);
      
      // First return all users individually, then return paired content
      // This maintains the structure where users are shown at the top, followed by other content
      return [...validUsers, ...makePairs(validContent)];
    } else if (searchType.slug === 'user') {
      return normalizeData(data.pages.flatMap(page => page.data?.users || []));
    } else if (searchType.slug === 'shopping') {
      return makePairs(normalizeData(data.pages.flatMap(page => page.data?.shopping || [])));
    } else if (searchType.slug === 'video') {
      const posts = normalizeData(data.pages.flatMap(page => page.data?.posts || []));
      const metUsers = normalizeData(data.pages.flatMap(page => page.data?.metUsers || []));
      return makePairs([...posts, ...metUsers]);
    } else if (searchType.slug === 'restaurant') {
      return makePairs(normalizeData(data.pages.flatMap(page => page.data?.restaurants || [])));
    } else if (searchType.slug === 'live') {
      return makePairs(normalizeData(data.pages.flatMap(page => page.data?.live || [])));
    } else {
      return [];
    }
  };

  const shouldShowLoader = initialLoading || isTabLoading || isLoading;

  return (
    <View className="bg-white flex-1">
      <ProductModal 
        visible={modalVisible} 
        onClose={() => setModalVisible(false)} 
        product={selectedProduct} 
      />

      <View className="py-[24px] px-[27px] relative flex-row items-center">
        <MaterialIcons
          name="arrow-back-ios"
          color="#000"
          size={24}
          onPress={() => navigation.navigate('FeedStack')}
        />
        <View className="w-[85%] flex-row items-center">
          <TextInput
            value={searchTxt}
            onChangeText={setSearchTxt}
            placeholder="Search..."
            style={{ color: 'black' }}
            className="rounded-[45px] border border-[#CECECE] w-full text-[#0000006b] text-[14px] pl-[27px] py-[8px] pr-[15px]"
            placeholderTextColor="#0000006b"
          />
          <TouchableOpacity className="absolute right-5">
            <Icons.SearchIcon color="#979797" width="20" height="20" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('ShopActivity')} className='px-2'>
          <Icon name='lock' size={25} />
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
                if (searchType === c) return;
                setIsTabLoading(!data || isDataEmpty());
                setSearchType(c);
              }}
              className={`${
                searchType.slug === c.slug && 'border-[#000] border-b-[2px]'
              } px-[18px] py-[5px] flex-row items-center`}>
              {c?.name.toLocaleLowerCase() === 'live' && (
                <View className="h-[8px] w-[8px] rounded-full bg-[#F13F59] mr-[4px]" />
              )}
              <Text
                className={`text-[14.72px] ${
                  searchType.slug === c.slug
                    ? 'text-black font-bold'
                    : 'text-[#767676] font-Regular'
                }`}>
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

      <View>
        {shouldShowLoader ? (
          <View className="items-center justify-center mt-[60%]">
            <ActivityIndicator size={40} color={colors.saffron} />
          </View>
        ) : (
          <FlatList
            contentContainerStyle={{ paddingBottom: '38%' }}
            data={getDataForCurrentTab()}
            keyExtractor={(item, i) => (item?._id || i.toString())}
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
            ListEmptyComponent={!shouldShowLoader && renderEmptyComponent()}
            onEndReached={onEndReached}
            onEndReachedThreshold={0.3}
            ListFooterComponent={
              isFetchingNextPage ? <ActivityIndicator size={28} color={colors.saffron} /> : null
            }
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          />
        )}
      </View>
    </View>
  );
};

export default FeedMomentsSearchScreen;
