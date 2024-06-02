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
import { useEffect, useState, useRef } from 'react';
import Api from '../../../services/Api';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import Ionicons from 'react-native-vector-icons/Fontisto';
import Ionicons2 from 'react-native-vector-icons/Ionicons';
import { setSelectedRestaurant } from '../../../store/restaurant/restaurantSlice';
import VideoWithLoader from '../../../components/VideoWithLoader';
import useDebouncedValue from '../../../hooks/useDebounce';
import UserItem from '../components/Search/UserItem';
import SearchVideo from '../components/Search/SearchVideo';
import SearchRestaurant from '../components/Search/SearchRestaurant';
import { storage } from '../../../../App';
import { setOtherUserProfileId } from '../../../store/uiSlice';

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
  // TODO: add types
  const [searchResult, setSearchResult] = useState<any>([]);
  const [searchType, setSearchType] = useState<Categories>(categories[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTxt, setSearchTxt] = useState('');
  const [videoUri, setVideoUri] = useState('');
  const [page, setPage] = useState(1);
  const { navigate }: any = useAppNavigation<NavigationProp<FeedStackParamList>>();
  const { user } = useSelector(userSelector);
  const debouncedSearchTerm = useDebouncedValue(searchTxt, 200);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [isModalVisible, setModalVisible] = useState(false);

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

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
    const result = storage.getString('tokensAndQueryId');
    const { accessToken } = JSON.parse(result ? result : JSON.stringify({ accessToken: '' }));
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        accessToken: accessToken,
      },
      signal,
    });
    return { ...(await response.json()), status: response.status };
  }

  const flatArray = (arr: any) => arr.flatMap((innerArray: any) => innerArray);

  const isEmptyData = data => {
    if (!data.length) return true;
    if (searchType.slug === 'video') {
      return data.every(subArray => {
        if (Array.isArray(subArray)) {
          return subArray.every(item => {
            return item.post?.media?.every(mediaItem => !mediaItem.mediaId);
          });
        } else {
          return subArray.post?.media?.every(mediaItem => !mediaItem.mediaId);
        }
      });
    } else {
      return data.every(subArray => {
        if (Array.isArray(subArray)) {
          return subArray.every(item => {
            return !item || (item.userName === undefined && item.name === undefined);
          });
        } else {
          return !subArray || (subArray.userName === undefined && subArray.name === undefined);
        }
      });
    }
  };

  const search = async (t: Categories, specificPage?: number, loadMoreData?: boolean) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    if (specificPage) setPage(specificPage);

    const pageToLoad = specificPage ? specificPage : page;

    const limit = searchTxt ? 7 : t.slug === 'user' ? 30 : 10;

    const url =
      Api.baseUrl +
      `met/all?type=${t.slug}&page=${pageToLoad}&limit=${limit}` +
      (searchTxt ? '&search=' + searchTxt.toLowerCase() : '');
    console.log('🚀 ~ search ~ url:', url);
    const res = await getData(url, abortController.signal);
    console.log('🚀 ~ search ~ res:', res.data);

    if (t.slug === 'video') {
      const posts = res.data?.posts ?? [];
      const metUsers = res.data?.metUsers ?? [];
      const videos = [...metUsers, ...posts];
      if (loadMoreData) setSearchResult((prev: any) => makePairs([...flatArray(prev), ...videos]));
      else setSearchResult(makePairs(videos));
    }
    if (t.slug === 'user') {
      const users = res.data?.users ?? [];
      if (loadMoreData) setSearchResult((prev: any) => [...prev, ...users]);
      else setSearchResult(users);
    }
    if (t.slug === 'restaurant') {
      const firstRestaurant = res.data?.restaurants[0];
      const restaurants = res.data?.restaurants;
      if (loadMoreData)
        setSearchResult((prev: any) => [
          prev[0],
          ...makePairs([...flatArray(prev.slice(1)), ...restaurants]),
        ]);
      else setSearchResult([[firstRestaurant], ...makePairs(restaurants.slice(1))]);
      console.log(restaurants, ';l;l;l;l;l');
      console.log(searchResult, ';l;l;l;l');
    }

    if (t.slug === 'all') {
      const posts = res.data?.posts ?? [];
      const metUsers = res.data?.metUsers ?? [];
      const restaurants = res.data?.restaurants ?? [];
      const postsAndRestaurants = [...metUsers, ...posts, ...restaurants];
      const pairedpostsAndRestaurants = makePairs(postsAndRestaurants);
      const users = res.data?.users ?? [];
      let searchUsers = users?.filter((e: any) => e?.userName);
      searchUsers = searchUsers.slice(0, 5);
      if (loadMoreData)
        setSearchResult((prev: any) => [
          ...prev.filter((el: any) => el?.metPeopleCount !== undefined),
          ...makePairs([
            ...flatArray(prev).filter((el: any) => el?.metPeopleCount === undefined),
            ...postsAndRestaurants,
          ]),
        ]);
      else setSearchResult([...searchUsers, ...pairedpostsAndRestaurants]);
    }
    setPage(prev => (specificPage ? 2 : prev + 1));

    setIsLoading(false);
  };

  const loadMore = () => {
    if (searchTxt) return;
    search(searchType, undefined, true);
  };

  const searchList = (c: Categories, specificPage?: number, loadMoreData?: boolean) => {
    setIsLoading(true);
    search(c, specificPage, loadMoreData);
  };

  useEffect(() => {
    setSearchResult([]);
    searchList(searchType, 1);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    if (isFocused && searchType.slug === 'restaurant') {
      searchList({ slug: 'restaurant', name: 'Restaurant' }, 1);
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
            searchResult={searchResult}
            setSearchResult={setSearchResult}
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
                setSearchResult([]);
                setSearchType(c);
                searchList(c, 1);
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
            data={isEmptyData(searchResult) ? [] : searchResult}
            keyExtractor={(item, i) => i.toString()}
            ListFooterComponent={() => <View style={{ height: 200 }} />}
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
            onEndReached={loadMore}
            onEndReachedThreshold={0.3}
          />
        )}
      </View>

      <Modal
        visible={isModalVisible}
        animationType="slide"
        onRequestClose={toggleModal}
        style={{ backgroundColor: 'black' }}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            <View style={{ alignSelf: 'flex-end' }}>
              <TouchableOpacity
                style={{
                  marginHorizontal: 16,
                  marginVertical: 16,
                }}
                onPress={toggleModal}>
                <Ionicons name="close-a" size={20} color="black" />
              </TouchableOpacity>
            </View>
            <VideoWithLoader
              style={{ borderRadius: 6 }}
              mediaId={videoUri}
              thumbnail
              muted
              repeat={false}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
};

export default FeedMomentsSearchScreen;
