import { View, Text, ScrollView, StyleSheet } from 'react-native';
import Video, { ResizeMode } from 'react-native-video';
import Icons from '../../../components/Icons';
import Header from '../../../components/Header/Header';
import FeedItemDetailsBar from '../../feed/components/FeedItemDetailsBar';
import { getImageLink, getVideoLink } from '../../moments/helpers/imageHelpers';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { NavigationProp } from '@react-navigation/native';

export const SlideViewScreen = ({ route }) => {
  const { navigate } = useAppNavigation<NavigationProp<any>>();
  const { videoDetails } = route.params;
  console.log(videoDetails.post.media[0].mediaId, 'video');
  const userFirst = {
    avatar: {
      mediaId: videoDetails.sender.photo.mediaId,
      mediaType: videoDetails.sender.photo.mediaType,
    },
    username: videoDetails.sender.userName,
  };

  const caption = videoDetails.post.subText;
  const senderId = videoDetails.sender._id;
  return (
    <View className="flex-1">
      <View className="mx-4 my-5">
        <Header showBackIcon backIconColor="#FFFFFF" />
      </View>
      <Video
        source={{
          uri: getVideoLink(videoDetails.post.media[0].mediaId),
        }}
        style={StyleSheet.absoluteFill}
        resizeMode={ResizeMode.COVER}
        repeat={true}
        paused={false}
      />
      <FeedItemDetailsBar
        userFirst={userFirst}
        caption={caption}
        navigate={navigate}
        userId1={senderId}
        users={[]}
      />
    </View>
  );
};
