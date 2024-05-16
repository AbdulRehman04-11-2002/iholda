import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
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
import { useEffect, useState } from 'react';
import Api from '../../../services/Api';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import Ionicons from 'react-native-vector-icons/Fontisto';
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

  const [isModalVisible, setModalVisible] = useState(false);

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  const isFocused = useIsFocused();

  // const handlePressUser = () => {
  //   navigation.navigate('ProfileStack', { screen: 'Profile', params: { isCurrentUser: false } });
  // };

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

  async function getData(url = '') {
    const result = storage.getString('tokensAndQueryId');
    const { accessToken } = JSON.parse(result ? result : JSON.stringify({ accessToken: '' }));
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        accessToken: accessToken,
      },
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
    if (specificPage) setPage(specificPage);
    // if(loadMoreData)

    const pageToLoad = specificPage ? specificPage : page;
    // setPage

    const limit = searchTxt ? 7 : t.slug === 'user' ? 30 : 10;

    const url =
      Api.baseUrl +
      `met/all?type=${t.slug}&page=${pageToLoad}&limit=${limit}` +
      (searchTxt ? '&search=' + searchTxt.toLowerCase() : '');
    console.log('🚀 ~ search ~ url:', url);
    const res = await getData(url);
    console.log('🚀 ~ search ~ res:', res.data);

    // if (!query || page === 1) setPage(prevState => prevState + 1);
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
      // setSearchResult((prev: any) => [...prev, [firstRestaurant], ...restaurants]);
      else setSearchResult([[firstRestaurant], ...makePairs(restaurants.slice(1))]);
      console.log(restaurants, ';l;l;l;l;l');
      console.log(searchResult, ';l;l;l;l');
    }

    if (t.slug === 'all') {
      // hard to understand code sorry for that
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

  // const renderFooter = () => {
  //   return (
  //     //Footer View with Load More button
  //     <View>
  //       <TouchableOpacity activeOpacity={0.9}>
  //         {isLoading ? <ActivityIndicator style={{marginLeft: 8}} /> : null}
  //       </TouchableOpacity>
  //     </View>
  //   );
  // };

  const loadMore = () => {
    if (searchTxt) return;
    console.log('Loading mor');
    search(searchType, undefined, true);
  };

  const searchList = (c: Categories, specificPage?: number, loadMoreData?: boolean) => {
    setIsLoading(true);
    search(c, specificPage, loadMoreData);
  };

  useEffect(() => {
    // searchList();
    setSearchResult([]);
    searchList(searchType, 1);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    if (isFocused && searchType.slug === 'restaurant') {
      // console.log('🚀 ~ FeedMomentsSearchScreen ~ searchType:', searchType);
      searchList({ slug: 'restaurant', name: 'Restaurant' }, 1);
    }
  }, [isFocused]);

  const renderItem = (item: any, index: number) => {
    // const isUser = item?.users && item?.users[0]?.metCount !== undefined;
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

    // if (index === 0) console.log(item);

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
          showBackIcon
          centerComponent={
            <View
              className="my-4 flex-1 border border-[#cecece] ml-4 mt-5 rounded-3xl px-5 flex-row items-center"
              style={Platform.OS === 'ios' ? { paddingVertical: 8 } : {}}>
              <TextInput
                value={searchTxt}
                onChangeText={setSearchTxt}
                placeholder="search"
                style={{ color: 'black' }}
                className="flex-1"
                placeholderTextColor={'#949494'}
              />
              <Icons.MagnitudeIcon color={'#cecece'} />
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
                if (isLoading || searchType === c) return;
                setSearchType(c);
                setSearchResult([]);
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
                      marginLeft: index === 0 ? 45 : 12,
                    }
                  : {
                      marginLeft: index === 0 ? 45 : 12,
                    }
              }>
              <Text className={text({ type: 'm16', class: 'text-center' })}>{c.name}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <View style={{ height: 20 }} />

      {/* <ScrollView className="px-5"> */}
      <View className="px-5">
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
                  // ? item.map((el, i) => renderItem(el, i))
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
            {/* <Video
                source={{ uri: getVideoLink(videoUri) }}
                rate={1.0}
                volume={1.0}
                muted={true}
                repeat
                resizeMode={'contain'}
                style={{ flex: 1 }}
              /> */}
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
      {/* </ScrollView> */}

      {/* <View className="bg-cultured px-4 py-3 rounded-xl flex-row mt-5 items-center">
        <View className="flex-row items-center">
          <View className="rounded-full border-[3px] border-saffron bg-gray-400 justify-center items-center">
            <Image
              source={{ uri: 'https://i.pravatar.cc/150?img=33' }}
              className="w-10 h-10 rounded-full"
            />
          </View>
          <View className="rounded-full  right-4 border-[3px] border-green-400  bg-gray-400">
            <Image
              source={{ uri: 'https://i.pravatar.cc/150?img=33' }}
              className="w-10 h-10 rounded-full"
            />
          </View>
        </View>
        <View>
          <Text className={text({ type: 'b16' })}>Bayuga and Ornela post</Text>
          <Text className={text({ type: 'r10' })}>Moments</Text>
        </View>
      </View> */}
    </View>
  );
};

export default FeedMomentsSearchScreen;
