import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  BackHandler,
  ActivityIndicator,
} from 'react-native';
import Video from 'react-native-video';
import Icons from '../../../components/Icons';
import Header from '../../../components/Header/Header';
import FeedItemDetailsBar from '../../feed/components/FeedItemDetailsBar';
import { getImageLink, getVideoLink } from '../../moments/helpers/imageHelpers';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { NavigationProp } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { userSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';

export const SlideViewScreen = ({ route, navigation }) => {
  const { navigate, goBack } = useAppNavigation<NavigationProp<any>>();
  const { videoDetails } = route.params;
  const { user } = useSelector(userSelector);
  const [videoLoading, setVideoLoading] = useState(true);
  const userFirst = {
    avatar: {
      mediaId: videoDetails?.sender?.photo?.mediaId,
      mediaType: videoDetails?.sender?.photo?.mediaType,
    },
    username: videoDetails?.sender?.userName,
  };

  useEffect(() => {
    const backAction = () => {
      goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [navigation]);

  const caption = videoDetails.post.subText;
  const senderId = videoDetails.sender._id;
  console.log(senderId, 'popopopo');
  return (
    <View className="flex-1 bg-black">
      <View className="mx-4 my-5">
        <Header showBackIcon backIconColor="#FFFFFF" />
      </View>
      {videoDetails?.post?.media[0]?.mediaType?.startsWith('video') ? (
        <>
          {videoLoading && (
            <View
              style={[
                StyleSheet.absoluteFill,
                { justifyContent: 'center', alignItems: 'center', backgroundColor: 'black' },
              ]}>
              <ActivityIndicator size="large" color="white" />
            </View>
          )}
          <Video
            source={{ uri: getVideoLink(videoDetails?.post?.media[0]?.mediaId) }}
            style={StyleSheet.absoluteFill}
            resizeMode={'cover'}
            repeat={true}
            paused={false}
            onLoadStart={() => setVideoLoading(true)}
            onLoad={() => setVideoLoading(false)}
          />
        </>
      ) : (
        <Image
          source={{
            uri: getImageLink(videoDetails?.post?.media[0]?.mediaId),
          }}
          style={StyleSheet.absoluteFill}
          resizeMode={'cover'}
        />
      )}
      <FeedItemDetailsBar
        userFirst={userFirst}
        loggedInUser={user}
        caption={caption}
        navigate={navigate}
        userId1={senderId}
        users={[]}
      />
    </View>
  );
};
