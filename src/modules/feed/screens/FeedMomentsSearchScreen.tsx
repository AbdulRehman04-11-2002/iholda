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
import { useInfiniteQuery, useQueryClient } from 'react-query';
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
      console.log("Full API response:", JSON.stringify(res));
      
      // Make sure we're accessing the correct data path
      const responseData = res.data || {};
      
      const isLastPage =
        (responseData.users?.length === 0 || !responseData.users) &&
        (responseData.restaurants?.length === 0 || !responseData.restaurants) &&
        (responseData.posts?.length === 0 || !responseData.posts) &&
        (responseData.shopping?.length === 0 || !responseData.shopping);
         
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
    useInfiniteQuery(['searchResults', searchType, debouncedSearchTerm, selectedCategoryId], fetchSearchResults, {
      getNextPageParam: lastPage => {
        return lastPage.nextPage ?? false;
      },
      onError: (error) => {
        console.error("Query error:", error);
      }
    });

  useEffect(() => {
    refetch().finally(() => setIsTabLoading(false));
  }, [debouncedSearchTerm, searchType]);

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  useEffect(() => {
    if (data) {
      setInitialLoading(false);
    }
    if (searchType.slug === 'all' && data?.pages) {
      const allData = data.pages.flatMap(page => {
        if (!page || !page.data) return [];
        
        // Collect all data types
        const users = page.data.users || [];
        const metUsers = page.data.metUsers || [];
        const posts = page.data.posts || [];
        const restaurants = page.data.restaurants || [];
        const shopping = page.data.shopping || [];
        
        return [...users, ...metUsers, ...posts, ...restaurants, ...shopping];
      });

      // Extract users - either by userName or by checking if they have firstName/lastName
      const users = allData.filter(item => 
        item && (item.userName || (item.firstName && !item.post && !item.merchant))
      ).slice(0, 5);
      
      // Non-users are everything else
      const nonUsers = allData.filter(item => 
        item && !users.includes(item)
      );

      setTopUsers(users);
      setShuffledData(nonUsers);
    }
  }, [data, searchType]);


  const renderItem = (item: any, index: number) => {
    if (!item) return null;
  
    // Improved type detection
    const isUser = item?._id && (
      item.firstName !== undefined || 
      item.userName !== undefined || 
      item.metPeopleCount !== undefined
    ) && !item.post && !item.merchant && !item.brand;
    
    const isRestaurant = item?.merchant || item?.name && item?.averageRating;
    
    // Use isFollowed directly if available, otherwise fall back to checking followers array
    const isFollowed = isUser ? 
      item?.isFollowed === true : 
      false;
    
      const isShopping = item?._id && item?.category && item?.name && item?.categoryDetails;
    
    // If it's a shopping item, render the shopping component
    if (isShopping) {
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
    
    // Handle post data
    const post = item?.post ? item?.post : item;
    if (item?.user && !post.users) {
      post['users'] = [item?.user];
    }
    post['metTitle'] = item?.metTitle ? item?.metTitle : item?.text;

    const postMedia = post?.media;
    const postUsers = item?.post ? item?.users : [item?.user];
    
    // Generate a display name for users if userName is not available
    const displayName = isUser ? 
      (item.userName || `${item.firstName || ''} ${item.lastName || ''}`.trim()) : 
      '';
    
    if (isUser && !displayName && !isRestaurant) return null;
    
    return isRestaurant ? (
      <SearchRestaurant
        name={item.name}
        averageRating={item?.averageRating}
        likeCount={item?.likeCount}
        mediaId={item?.coverImage?.mediaId}
        onPress={() => {
          dispatch(setSelectedRestaurant(item));
          navigation.navigate('RestaurentDetail', { item });
        }}
        index={index}
      />
    ) : isUser ? (
      isMe(item?._id ?? '') ? null : (
        <UserItem
          onPress={() => {
            const isCurrentUser = isMe(item?._id ?? '');
            if (!isCurrentUser) {
              dispatch(setOtherUserProfileId(item?._id));
            }
            navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
          }}
          mediaId={item?.photo?.mediaId}
          metPeopleCount={item?.metPeopleCount || 0}
          userName={displayName}
          _id={item?._id}
          isFollowed={isFollowed}
          index={index}
          user={user}
          refetch={refetch}
          searchResult={data ? data.pages.flatMap(page => page.data.users || []) : []}
          setSearchResult={refetch}
        />
      )
    ) : index === 0 && searchType.slug === categories[0].slug ? null : (
      <SearchVideo
        postMedia={postMedia}
        postUsers={postUsers}
        post={post}
        navigation={navigation}
      />
    );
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

  const onRefresh = () => {
    if (searchType.slug === 'all') {
      setRefreshing(true);
      const newShuffledData = shuffleArray([...shuffledData]);
      setShuffledData(newShuffledData);

      // Update the query cache with shuffled data
      queryClient.setQueryData(['searchResults', searchType, debouncedSearchTerm], oldData => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map(page => ({
            ...page,
            data: {
              ...page.data,
              posts: newShuffledData.filter(item => item.post),
              restaurants: newShuffledData.filter(item => item.merchant),
              users: topUsers,
            },
          })),
        };
      });

      setRefreshing(false);
    } else {
      refetch();
    }
  };

  const onEndReached = () => {
    if (hasNextPage) {
      fetchNextPage().then(newData => {
        if (searchType.slug === 'all' && newData) {
          const newNonUsers = newData.pages.flatMap(page => {
            if (!page || !page.data) return [];
            return [
              ...(page.data.metUsers || []),
              ...(page.data.posts || []),
              ...(page.data.restaurants || []),
              ...(page.data.shopping || []),
            ];
          });

          const updatedShuffledData = shuffleArray([...shuffledData, ...newNonUsers]);
          setShuffledData(updatedShuffledData);

          // Update the query cache with the updated shuffled data
          queryClient.setQueryData(['searchResults', searchType, debouncedSearchTerm], oldData => {
            return {
              ...oldData,
              pages: oldData.pages.concat(newData.pages).map(page => ({
                ...page,
                data: {
                  ...page.data,
                  posts: updatedShuffledData.filter(item => item.post),
                  restaurants: updatedShuffledData.filter(item => item.merchant),
                  users: topUsers,
                },
              })),
            };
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
    
    if (searchType.slug === 'all') {
      return [...topUsers, ...makePairs(shuffledData)];
    } else if (searchType.slug === 'user') {
      return data.pages.flatMap(page => page.data?.users || []) || [];
    } else if (searchType.slug === 'shopping') {
      return makePairs(data.pages.flatMap(page => page.data?.shopping || []) || []);
    } else {
      return makePairs(
        data.pages.flatMap(page => {
          if (!page || !page.data) return [];
          if (searchType.slug === 'video') {
            return [...(page.data.posts || []), ...(page.data.metUsers || [])];
          } else if (searchType.slug === 'restaurant') {
            return page.data.restaurants || [];
          } else if (searchType.slug === 'live') {
            return page.data.live || [];
          } else {
            if (page.pageNumber === 1) {
              return [
                ...(page.data.users || []),
                ...(page.data.metUsers || []),
                ...(page.data.posts || []),
                ...(page.data.restaurants || []),
                ...(page.data.shopping || []),
              ];
            } else {
              return [
                ...(page.data.metUsers || []),
                ...(page.data.posts || []),
                ...(page.data.restaurants || []),
                ...(page.data.shopping || []),
              ];
            }
          }
        }) || []
      );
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