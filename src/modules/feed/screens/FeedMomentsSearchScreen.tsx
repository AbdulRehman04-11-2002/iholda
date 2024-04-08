import {
  ActivityIndicator,
  Animated,
  FlatList,
  Image,
  ImageBackground,
  Modal,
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
import Input from '../../../components/Input';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import colors from '../../../theme/colors';
import { text } from '../../../theme/text';

import { FeedStackParamList } from '../FeedStackNavigator';
import { useEffect, useState } from 'react';
import Api from '../../../services/Api';
import { getImageLink, getVideoLink } from '../../../modules/moments/helpers/imageHelpers';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import Video from 'react-native-video';
import Antdesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Fontisto';
import { setSelectedRestaurant } from '../../../store/restaurant/restaurantSlice';
import VideoWithLoader from '../../../components/VideoWithLoader';
import useDebouncedValue from '../../../hooks/useDebounce';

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
  const debouncedSearchTerm = useDebouncedValue(searchTxt, 250);

  const [isModalVisible, setModalVisible] = useState(false);

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  const isFocused = useIsFocused();

  // const handlePressUser = () => {
  //   navigation.navigate('ProfileStack', { screen: 'Profile', params: { isCurrentUser: false } });
  // };

  const isMe = (id: string) => id === user?._id;

  async function getData(url = '') {
    const response = await fetch(url, {
      method: 'GET',
    });
    return { ...(await response.json()), status: response.status };
  }

  const search = async (t: Categories, specificPage?: number) => {
    console.log('🚀 ~ search ~ t:', t);
    if (specificPage) setPage(specificPage);

    const limit = searchTxt ? 5 : t.slug === 'user' ? 100 : 5;

    const url =
      Api.baseUrl +
      `met/all?type=${t.slug}&page=1&limit=${limit}` +
      (searchTxt ? '&search=' + searchTxt.toLowerCase() : '');
    console.log('🚀 ~ search ~ url:', url);
    const res = await getData(url);
    // console.log('🚀 ~ search ~ res:', res);

    // if (!query || page === 1) setPage(prevState => prevState + 1);
    if (t.slug === 'video') {
      const posts = res.data?.posts ?? [];
      setSearchResult([...res.data?.metUsers, ...posts]);
    }
    if (t.slug === 'user') {
      setSearchResult(res.data?.users?.filter((e: any) => !e?.followers?.includes(user?._id)));
    }
    if (t.slug === 'restaurant') setSearchResult(res.data?.restaurants);
    // item?.followers?.includes(user?._id)
    if (t.slug === 'all') {
      const posts = res.data?.posts ?? [];
      let searchUsers = res.data?.users?.filter((e: any) => !e?.followers?.includes(user?._id) && e?.userName)
      searchUsers = searchUsers.slice(0, 5);
      setSearchResult([
        ...searchUsers,
        ...res.data?.metUsers,
        ...posts,
        ...res.data?.restaurants,
      ]);
    }
    // setSearchResult([
    //   ...res.data?.users?.filter((e: any) => !e?.followers?.includes(user?._id))?.slice(0, 3),
    //   ...res.data?.metUsers,
    //   ...res.data?.metUsers,
    // ]);
    setIsLoading(false);

    // if (specificPage || query) setSearchResult(res.data);
    // else setSearchResult(prevState => prevState.concat(res.data));
  };

  const followUnfollowUser = async (userId: string, followed: boolean, userIndex: number) => {
    try {
      await Api.followUnFollowUseer(userId, followed);

      // const userIndex = searchResult.findIndex((d: any) => d._id == userId);

      const followers = followed
        ? searchResult[userIndex].followers.filter((f: string) => f !== user?._id)
        : [...searchResult[userIndex].followers, user?._id];

      searchResult[userIndex] = { ...searchResult[userIndex], followers };

      setSearchResult([...searchResult]);
    } catch (error) {
      // // console.log('🚀 ~ followUnfollowUser ~ error:', error);
    }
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

  // const isCloseToBottom = ({
  //   layoutMeasurement,
  //   contentOffset,
  //   contentSize,
  // }: any) => {
  //   const paddingToBottom = 20;
  //   return (
  //     layoutMeasurement.height + contentOffset.y >=
  //     contentSize.height - paddingToBottom
  //   );
  // };

  const searchList = (c: Categories) => {
    setIsLoading(true);

    search(c);
  };

  useEffect(() => {
    searchList(searchType);
  }, [searchType.slug]);

  useEffect(() => {
    // searchList();
    searchList(searchType);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    if (isFocused && searchType.slug === 'restaurant') {
      // console.log('🚀 ~ FeedMomentsSearchScreen ~ searchType:', searchType);
      searchList({ slug: 'restaurant', name: 'Restaurant' });
    }
  }, [isFocused]);

  return (
    <View className="bg-white flex-1">
      <View className="px-4">
        <Header
          showBackIcon
          centerComponent={
            <View className="my-4 flex-1 border border-[#cecece] ml-4 mt-5 rounded-3xl px-5 flex-row items-center">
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
                if (isLoading) return;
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

      <ScrollView className="px-5">
        {isLoading ? (
          <ActivityIndicator />
        ) : (
          <View className={`flex-row justify-between`} style={{ flexWrap: 'wrap' }}>
            {searchResult?.map((item: any, index: number) => {
              // const isUser = item?.users && item?.users[0]?.metCount !== undefined;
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
                  <TouchableOpacity
                    onPress={() => {
                      dispatch(setSelectedRestaurant(item));
                      navigation.navigate('RestaurentDetail', { item });
                    }}
                    // className="flex-1 mx-2 mb-1 ml-4 bg-black w-full"
                    className={`${index === 0 ? 'w-[100%]' : 'w-[49%]'} mt-2 pl-0`}>
                    <ImageBackground
                      source={{
                        uri: getImageLink(item?.coverImage?.mediaId),
                      }}
                      resizeMode="cover"
                      className="rounded-3xl overflow-hidden w-[100%] h-[240px] items-end justify-end">
                      <View
                        style={{
                          marginRight: 30,
                          marginBottom: 20,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 5,
                        }}>
                        <Antdesign name="hearto" color={'#fff'} size={20} />
                        <Text className={text({ type: 'r12', class: 'text-white' })}>
                          {item?.likeCount ? item?.likeCount : 0}
                        </Text>
                      </View>
                    </ImageBackground>
                    <View className="flex-row justify-between mt-1 px-1">
                      <Text className={text({ type: 'r13', class: 'font-bold' })}>{item.name}</Text>
                      <View className="flex-row items-center gap-3">
                        <Antdesign name="star" color={'#ffc859'} size={15} />

                        <Text className={text({ type: 'r13', class: 'font-bold' })}>
                          {Math.floor(item?.averageRating)}.0
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ) : isUser ? (
                  isMe(item?._id ?? '') ? null : (
                    <TouchableOpacity
                      onPress={() => {
                        navigate(isMe(item?._id ?? '') ? 'ProfileStack' : 'OtherUserProfileMain', {
                          userId: item?._id,
                        });
                      }}
                      className="p-2 flex-row items-center px-0 w-full">
                      <Image
                        source={{
                          uri: item?.photo?.mediaId
                            ? getImageLink(item?.photo?.mediaId)
                            : 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQg23bqTJ8NSFQ6vjY81zv-2Av8fZY6Zls9gg&usqp=CAU',
                        }}
                        resizeMode={item?.photo?.mediaId ? 'cover' : 'contain'}
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 50,
                          marginRight: 10,
                        }}
                      />
                      <View style={{ flex: 1 }}>
                        <Text className="font-semibold">{item.userName}</Text>
                        <Text className="text-gray-500">Met {item?.metPeopleCount} people</Text>
                      </View>
                      <View>
                        <TouchableOpacity
                          onPress={() => followUnfollowUser(item?._id, isFollowed, index)}
                          className={isFollowed ? 'bg-[#eeeeee]' : 'bg-[#52c3ff]'}
                          style={{
                            paddingVertical: 5,
                            paddingHorizontal: 15,
                            borderRadius: 5,
                          }}>
                          <Text style={{ fontSize: 13 }}>
                            {isFollowed ? 'Following' : 'Follow'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  )
                ) : index === 0 && searchType.slug === categories[0].slug ? null : (
                  <TouchableOpacity
                    onPress={() => {
                      if (!postMedia[0]?.mediaType?.includes('video')) return;
                      const users = postUsers?.map((e: any) => ({
                        user: e,
                      }));
                      const met = !post?.met
                        ? undefined
                        : {
                            _id: post?.met ? post?.met : null,
                            users: postUsers,
                          };
                      const data = {
                        users: users,
                        bookmark: {
                          post: { ...post, users: users, met },
                          met,
                          users,
                          createdBy: post?.createdBy,
                        },
                      };
                      navigation.navigate('FeedDetailView', { item: data });
                      // setVideoUri(item.post?.media[0]?.mediaId);
                      // toggleModal();
                    }}
                    className="w-[48%] mb-1">
                    {postMedia[0]?.mediaType?.includes('video') ? (
                      <View className="rounded-md overflow-hidden w-[100%] h-[240px]">
                        {/* <Video
                          paused={true}
                          resizeMode="cover"
                          source={{
                            uri: getVideoLink(item.post?.media[0]?.mediaId),
                          }}
                          style={{ borderRadius: 6, width: '100%', height: '100%' }}
                        /> */}
                        <VideoWithLoader
                          style={{ borderRadius: 6 }}
                          mediaId={postMedia[0]?.mediaId}
                          imageThumbnail={getImageLink(post?.thumbnail?.mediaId)}
                          muted
                          repeat={false}
                        />
                      </View>
                    ) : (
                      <Image
                        source={{
                          uri: getImageLink(postMedia[0]?.mediaId),
                        }}
                        resizeMode="cover"
                        className="rounded-md w-[100%] h-[240px]"
                      />
                    )}
                    <Text className={text({ type: 'r12' })}>{post.metTitle}</Text>
                    <View className="flex-row justify-between mt-1">
                      <Text className={text({ type: 'r12' })} style={{ fontWeight: 'bold' }}>
                        @{postUsers ? postUsers[0]?.userName : ''}
                      </Text>
                      <Text className={text({ type: 'r12' })}>{post?.likes?.length} likes</Text>
                    </View>
                  </TouchableOpacity>
                );
            })}
          </View>
        )}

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
      </ScrollView>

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
