import React, { useState, useRef, useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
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
import Ionicons from 'react-native-vector-icons/Fontisto';
import Ionicons2 from 'react-native-vector-icons/Ionicons';
import { setSelectedRestaurant } from '../../../store/restaurant/restaurantSlice';
import VideoWithLoader from '../../../components/VideoWithLoader';
import useDebouncedValue from '../../../hooks/useDebounce';
import UserItem from '../components/Search/UserItem';
import SearchVideo from '../components/Search/SearchVideo';
import SearchRestaurant from '../components/Search/SearchRestaurant';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import { useInfiniteQuery } from 'react-query';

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

const FeedMomentsSearchScreen = () => {
  const navigation: any = useNavigation();
  const dispatch = useDispatch();
  const [searchType, setSearchType] = useState<Categories>(categories[0]);
  const [searchTxt, setSearchTxt] = useState('');
  const { navigate }: any = useAppNavigation<NavigationProp<FeedStackParamList>>();
  const { user } = useSelector(userSelector);
  const { token } = useSelector(tokensSelector);
  console.log(token, 'token');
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
    refetch();
  }, [debouncedSearchTerm, searchType]);

  useEffect(() => {
    if (isFocused && searchType.slug === 'restaurant') {
      refetch();
    }
  }, [isFocused]);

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
                setSearchType(c);
                refetch();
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

      <View style={{ height: 20 }} />

      <View>
        {isLoading ? (
          <ActivityIndicator />
        ) : (
          <FlatList
            contentContainerStyle={{ paddingBottom: '38%' }}
            data={
              data
                ? searchType.slug === 'user'
                  ? data.pages.flatMap(page => page.data.users || [])
                  : makePairs(
                      data.pages.flatMap(page => {
                        if (!page || !page.data) return [];
                        console.log('Page data:', page.data.pageNumber);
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
                      })
                    )
                : []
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
            ListEmptyComponent={renderEmptyComponent}
            onEndReached={() => {
              if (hasNextPage) {
                fetchNextPage();
              }
            }}
            onEndReachedThreshold={0.3}
            ListFooterComponent={isFetchingNextPage ? <ActivityIndicator /> : null}
          />
        )}
      </View>
    </View>
  );
};
sss;

export default FeedMomentsSearchScreen;
