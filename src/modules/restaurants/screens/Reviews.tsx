import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ImageBackground,
  Modal,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Antdesign from 'react-native-vector-icons/AntDesign';
import Video, { ResizeMode } from 'react-native-video';
import { text } from '../../../theme/text';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Api from '../../../services/Api';
import { Review } from '../types';
import { getImageLink, getVideoLink } from '../../../modules/moments/helpers/imageHelpers';
import { useDispatch } from 'react-redux';
import Ionicons from 'react-native-vector-icons/Fontisto';
import { setSelectedPost } from '../../../store/restaurant/restaurantSlice';
import Icon from 'react-native-vector-icons/Entypo';

type ReviewType = 'all' | 'service' | 'food' | 'hygiene';

export default function Reviews({ id = '' }) {
  const [reviewType, setReviewType] = useState<ReviewType>('all');
  const [reviews, setReviews] = useState<Review[]>([]);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [recentReviews, setRecentReviews] = useState<Review[]>([]);
  const [videoUri, setVideoUri] = useState('');
  const [isLoading, setLoading] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  const reviewsTypes: ReviewType[] = ['all', 'service', 'food', 'hygiene'];

  const getRecentReviews = (reviews: Review[]) => {
    // Get the current date
    const currentDate = new Date();

    // Calculate the date one week ago
    const oneWeekAgo = new Date(currentDate.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Filter reviews that are one week old or newer
    const recentReviews = reviews.filter(review => {
      const reviewDate = new Date(review.createdAt);
      return reviewDate >= oneWeekAgo;
    });

    return recentReviews;
  };

  const getRatings = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        Api.baseUrl + `rating/cartpo-shop/${id}?category=${reviewType}`,
        {
          method: 'GET',
        }
      );
      if (response.status !== 200) return;

      const { data: res } = await response.json();
      setReviews(res.data);
      setRecentReviews(getRecentReviews(res.data));
    } catch (error) {
      console.log('🚀 ~ getRatings ~ error:', error);
    } finally {
      setLoading(false);
    }
  };

  // useEffect(() => {
  //   getRatings();
  // },[]);

  useEffect(() => {
    getRatings();
  }, [reviewType]);

  return (
    <View className="px-2">
      <Text className={text({ type: 'b18', class: 'pl-1 pt-5' })}>Sort reviews by</Text>

      <View className="flex-row mt-4 pl-1">
        <FlatList
          data={reviewsTypes}
          horizontal
          keyExtractor={e => e}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item: c, index }) => (
            <TouchableOpacity
              onPress={() => setReviewType(c)}
              className={'flex-grow-0 py-2.5 px-8 rounded-2xl mr-6 mb-1'}
              style={{
                shadowColor: '#000',
                shadowOffset: {
                  width: 0,
                  height: 1,
                },
                shadowOpacity: 0.22,
                shadowRadius: 2.22,

                elevation: 3,

                backgroundColor: reviewType === c ? '#0584fa' : '#f2f2f2',
              }}>
              <Text
                className={text({
                  type: 'm16',
                  class: `text-center ${reviewType !== c ? 'text-black' : 'text-white'} capitalize`,
                })}>
                {c}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {recentReviews.length ? (
        <Text className={text({ type: 'r15', class: 'pl-1 pt-5' })}>Recent</Text>
      ) : null}
      {isLoading ? (
        <ActivityIndicator size="large" color="black" style={{ marginTop: '26%' }} />
      ) : (
        <View>
          <FlatList
            data={recentReviews}
            horizontal
            keyExtractor={e => e._id}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item: c, index }) => (
              <TouchableOpacity
                onPress={() => {
                  dispatch(setSelectedPost({ video: c.post, rating: c.star }));
                  navigation.navigate('Feed');
                }}
                className="h-[200] w-[150] rounded-md overflow-hidden justify-center items-center mt-2 mr-3">
                {c.post.media[0]?.mediaType?.includes('video') ? (
                  <View className="absolute h-full w-full">
                    <Video
                      source={{ uri: getVideoLink(c.post.media[0]?.mediaId) }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode={ResizeMode.COVER}
                      // controlTimeout={1500} // hide controls after ms of inactivity
                      // useNativeControls
                      paused={true}
                    />
                    <View className="items-center justify-center absolute w-full h-full">
                      <Icon name="controller-play" size={50} color="white" />
                    </View>
                  </View>
                ) : (
                  <Image
                    source={{
                      uri: getImageLink(c.post.media[0]?.mediaId),
                    }}
                    resizeMode="cover"
                    className="h-full w-full absolute "
                  />
                )}

                <View className="flex-row absolute bottom-2 justify-center gap-1">
                  {[1, 2, 3, 4, 5].map(item => (
                    <Antdesign
                      key={item}
                      name={'star'}
                      color={c.star < item ? '#c4c4c4' : '#ffc859'}
                      size={15}
                    />
                  ))}
                  {/*  */}
                  {/* <Antdesign name="star" color={'#ffc859'} size={15} />
              <Antdesign name="star" color={'#ffc859'} size={15} />
              <Antdesign name="star" color={'#ffc859'} size={15} />
              <Antdesign name="star" color={'#ffc859'} size={15} />
              <Antdesign name="star" color={'#ffc859'} size={15} /> */}
                </View>
              </TouchableOpacity>
            )}
          />

          {reviews.length ? (
            <Text className={text({ type: 'r15', class: 'pl-1 pt-5' })}>More</Text>
          ) : null}

          <FlatList
            data={reviews}
            keyExtractor={e => e._id}
            showsHorizontalScrollIndicator={false}
            numColumns={2}
            renderItem={({ item: c, index }) => (
              <TouchableOpacity
                onPress={() => {
                  dispatch(setSelectedPost({ video: c.post, rating: c.star }));
                  navigation.navigate('Feed');
                }}
                className="h-[280] flex-1 rounded overflow-hidden justify-center items-center mt-2 mr-3">
                {/* <TouchableOpacity
              onPress={() => {
                dispatch(setSelectedPost({ video: c.post, rating: c.star }));
                navigation.navigate('Feed');
              }}> */}
                {c.post?.media[0]?.mediaType?.includes('video') ? (
                  <View className="absolute h-full w-full">
                    <Video
                      source={{ uri: getVideoLink(c.post.media[0]?.mediaId) }}
                      style={{ width: 220, height: 400 }}
                      resizeMode={ResizeMode.COVER}
                      paused={true}

                      // shouldPlay={false}
                      // resizeMode={ResizeMode.COVER}
                      // isLooping={false}
                      // useNativeControls={false} // Explicitly set to false to hide controls
                    />
                    <View className="items-center justify-center absolute w-full h-full">
                      <Icon name="controller-play" size={50} color="white" />
                    </View>
                  </View>
                ) : (
                  // </TouchableOpacity>
                  <Image
                    source={{
                      uri: getImageLink(c.post.media[0]?.mediaId),
                    }}
                    resizeMode="cover"
                    className="h-full w-full absolute "
                  />
                )}
                {/* </TouchableOpacity> */}
                <View className="flex-row absolute bottom-2 justify-center gap-1">
                  {[1, 2, 3, 4, 5].map(item => (
                    <Antdesign
                      key={item}
                      name={'star'}
                      color={c.star < item ? '#c4c4c4' : '#ffc859'}
                      size={20}
                    />
                  ))}
                  {/* <Antdesign name="star" color={'#ffc859'} size={15} />
              <Antdesign name="star" color={'#ffc859'} size={15} />
              <Antdesign name="star" color={'#ffc859'} size={15} />
              <Antdesign name="star" color={'#ffc859'} size={15} />
              <Antdesign name="star" color={'#ffc859'} size={15} /> */}
                </View>
              </TouchableOpacity>
            )}
          />

          {reviews.length === 0 && (
            <View style={{ marginTop: '20%', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 16, color: 'black', flex: 1 }}>No reviews found</Text>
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
                <Video
                  source={{ uri: getVideoLink(videoUri) }}
                  rate={1.0}
                  volume={1.0}
                  muted={true}
                  repeat
                  resizeMode={ResizeMode.CONTAIN}
                  style={{ flex: 1 }}
                />
              </View>
            </SafeAreaView>
          </Modal>
        </View>
      )}
    </View>
  );
}
