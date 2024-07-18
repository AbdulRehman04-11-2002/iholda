import React, { useState, useRef, useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  RefreshControl,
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

type Categories =
  | { slug: 'all'; name: 'All' }
  | { slug: 'video'; name: 'Videos' }
  | { slug: 'restaurant'; name: 'Restaurant' }
  | { slug: 'user'; name: 'People' };

const categories: Categories[] = [
  { slug: 'all', name: 'All' },
  { slug: 'video', name: 'Videos' },
  { slug: 'user', name: 'People' },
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
  const [isTabLoading, setIsTabLoading] = useState(false); // New state for tab loading
  const queryClient = useQueryClient();
  const { navigate }: any = useAppNavigation<NavigationProp<FeedStackParamList>>();
  const { user } = useSelector(userSelector);
  const { token } = useSelector(tokensSelector);
  const debouncedSearchTerm = useDebouncedValue(searchTxt, 200);
  const abortControllerRef = useRef<AbortController | null>(null);

  const isFocused = useIsFocused();

  const isMe = (id: string) => id === user?._id;

  function makePairs(arr: any) {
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

  const fetchSearchResults = async ({ pageParam = 1 }) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const limit = searchTxt ? 10 : searchType.slug === 'user' ? 30 : 10;

    const url =
      Api.baseUrl +
      `met/all?type=${searchType.slug}&page=${pageParam}&limit=${limit}` +
      (searchTxt ? '&search=' + searchTxt.toLowerCase() : '');
    const res = await getData(url, abortController.signal);

    const isLastPage =
      res.data.posts.length === 0 &&
      res.data.restaurants.length === 0 &&
      res.data.users.length === 0;

    return {
      data: res.data,
      nextPage: isLastPage ? undefined : pageParam + 1,
      pageNumber: pageParam,
    };
  };

  const { data, fetchNextPage, hasNextPage, refetch, isLoading, isFetchingNextPage } =
    useInfiniteQuery(['searchResults', searchType, debouncedSearchTerm], fetchSearchResults, {
      getNextPageParam: lastPage => {
        return lastPage.nextPage ?? false;
      },
    });

  useEffect(() => {
    refetch().finally(() => setIsTabLoading(false)); // Set isTabLoading to false after fetching
  }, [debouncedSearchTerm, searchType]);

  useEffect(() => {
    if (isFocused && searchType.slug === 'restaurant') {
      refetch();
    }
  }, [isFocused]);

  useEffect(() => {
    if (data) {
      setInitialLoading(false);
    }
    if (searchType.slug === 'all' && data) {
      const allData = data.pages.flatMap(page => {
        if (!page || !page.data) return [];
        return [
          ...(page.data.users || []),
          ...(page.data.metUsers || []),
          ...(page.data.posts || []),
          ...(page.data.restaurants || []),
        ];
      });

      const users = allData.filter(item => item.userName).slice(0, 5);
      const nonUsers = allData.filter(item => !item.userName);

      setTopUsers(users);
      setShuffledData(nonUsers);
    }
  }, [data, searchType]);

  const renderItem = (item: any, index: number) => {
    if (!item) return null;
    const isUser = !item?.post && !item?.user;
    const isRestaurant = item?.merchant;
    const isFollowed = isUser ? item?.followers?.includes(user?._id) : false;

    const post = item?.post ? item?.post : item;
    if (item?.user) {
      post['users'] = [item?.user];
    }
    post['metTitle'] = item?.metTitle ? item?.metTitle : item?.text;

    const postMedia = post?.media;
    const postUsers = item?.post ? item?.users : [item?.user];
    if (isUser && !item.userName && !isRestaurant) return null;
    else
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
            metPeopleCount={item?.metPeopleCount}
            userName={item.userName}
            _id={item?._id}
            isFollowed={isFollowed}
            index={index}
            user={user}
            searchResult={data ? data.pages.flatMap(page => page.data.users) : []}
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
        return data.pages.every(page => page.data.users.length === 0);
      case 'restaurant':
        return data.pages.every(page => page.data.restaurants.length === 0);
      case 'video':
        return data.pages.every(
          page => page.data.posts.length === 0 && page.data.metUsers.length === 0
        );
      default:
        return data.pages.every(
          page =>
            page.data.users.length === 0 &&
            page.data.metUsers.length === 0 &&
            page.data.posts.length === 0 &&
            page.data.restaurants.length === 0
        );
    }
  };

  const shouldShowLoader = initialLoading || isTabLoading || isLoading || (!data && isDataEmpty());

  return (
    <View className="bg-white flex-1">
      <View className="px-4">
        <Header
          leftComponent={<Ionicons2 name="chevron-back-outline" size={30} />}
          onPressLeft={() => navigation.goBack()}
          centerComponent={
            <View
              className="my-4 flex-1 border border-[#cecece] ml-1 mt-5 rounded-3xl px-5 flex-row items-center"
              style={Platform.OS === 'ios' ? { paddingVertical: 8 } : {}}>
              <TextInput
                value={searchTxt}
                onChangeText={setSearchTxt}
                placeholder="search"
                style={{ color: 'black' }}
                className="flex-1"
                placeholderTextColor={'#949494'}
              />
              <Icons.MagnitudeIcon color={'#969697'} />
            </View>
          }
        />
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
                setIsTabLoading(!data || isDataEmpty()); // Set loading state based on data
                setSearchType(c);
              }}
              className={
                (searchType.slug === c.slug ? 'bg-[#ffde71] ' : 'border border-[#808080]') +
                'flex-grow-0 py-1 px-4 rounded-[50px] mx-1'
              }
              style={
                searchType.slug === c.slug
                  ? {
                      shadowColor: '#000',
                      shadowOffset: {
                        width: 0,
                        height: 1,
                      },
                      shadowOpacity: 0.22,
                      shadowRadius: 2.22,

                      elevation: 3,
                      marginLeft: index === 0 ? 30 : 12,
                    }
                  : {
                      marginLeft: index === 0 ? 30 : 12,
                    }
              }>
              <Text className={text({ type: 'm14', class: 'text-center font-Regular' })}>
                {c.name}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <View style={{ height: 10 }} />

      <View>
        {shouldShowLoader ? (
          <View className="items-center justify-center mt-[60%]">
            <ActivityIndicator size={40} color={colors.saffron} />
          </View>
        ) : (
          <FlatList
            contentContainerStyle={{ paddingBottom: '38%' }}
            data={
              searchType.slug === 'all'
                ? [...topUsers, ...makePairs(shuffledData)]
                : searchType.slug === 'user'
                ? data?.pages?.flatMap(page => page.data.users || []) || []
                : makePairs(
                    data?.pages?.flatMap(page => {
                      if (!page || !page.data) return [];
                      if (searchType.slug === 'video') {
                        return [...(page.data.posts || []), ...(page.data.metUsers || [])];
                      } else if (searchType.slug === 'user') {
                        return page.data.users || [];
                      } else if (searchType.slug === 'restaurant') {
                        return page.data.restaurants || [];
                      } else {
                        if (page.pageNumber === 1) {
                          return [
                            ...(page.data.users || []),
                            ...(page.data.metUsers || []),
                            ...(page.data.posts || []),
                            ...(page.data.restaurants || []),
                          ];
                        } else {
                          return [
                            ...(page.data.metUsers || []),
                            ...(page.data.posts || []),
                            ...(page.data.restaurants || []),
                          ];
                        }
                      }
                    }) || []
                  )
            }
            keyExtractor={(item, i) => i.toString()}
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
            ListEmptyComponent={!shouldShowLoader && renderEmptyComponent}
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
