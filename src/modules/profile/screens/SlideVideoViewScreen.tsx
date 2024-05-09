import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  BackHandler,
  ActivityIndicator,
  AppState,
} from 'react-native';
import Video from 'react-native-video';
import Icons from '../../../components/Icons';
import Header from '../../../components/Header/Header';
import FeedItemDetailsBar from '../../feed/components/FeedItemDetailsBar';
import { getImageLink, getVideoLink } from '../../moments/helpers/imageHelpers';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { NavigationProp } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { userSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import { getAudioLink } from '../../moments/helpers/imageHelpers';

const audioRecorderPlayer = new AudioRecorderPlayer();

export const SlideViewScreen = ({ route, navigation }) => {
  const { navigate, goBack } = useAppNavigation<NavigationProp<any>>();
  const { videoDetails } = route.params;
  const { user } = useSelector(userSelector);
  const [videoLoading, setVideoLoading] = useState(true);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const audio = videoDetails?.post?.audio;
  const isAudioPlayingRef = useRef(isAudioPlaying);

  useEffect(() => {
    isAudioPlayingRef.current = isAudioPlaying;
  }, [isAudioPlaying]);

  const startPlayback = async () => {
    await audioRecorderPlayer.startPlayer(getAudioLink(audio.mediaId));
    audioRecorderPlayer.addPlayBackListener(e => {
      if (e.currentPosition === e.duration) {
        stopAudio();
      }
    });
    setIsAudioPlaying(true);
  };

  const stopAudio = async () => {
    await audioRecorderPlayer.stopPlayer();
    audioRecorderPlayer.removePlayBackListener();
    setIsAudioPlaying(false);
  };

  useEffect(() => {
    if (audio && audio.mediaId) {
      startPlayback();
    }

    return () => {
      stopAudio();
    };
  }, [audio]);

  const userFirst = {
    avatar: {
      mediaId: videoDetails?.sender?.photo?.mediaId,
      mediaType: videoDetails?.sender?.photo?.mediaType,
    },
    username: videoDetails?.sender?.userName,
  };

  useEffect(() => {
    let wasPlayingBeforeAppStateChange = false;

    const handleAppStateChange = status => {
      if (status === 'background' || status === 'inactive') {
        if (isAudioPlayingRef.current) {
          stopAudio();
          wasPlayingBeforeAppStateChange = true;
        }
      } else if (status === 'active' && wasPlayingBeforeAppStateChange) {
        startPlayback();
        wasPlayingBeforeAppStateChange = false; // Reset the flag
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    const backAction = () => {
      goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [navigation]);

  const caption = videoDetails?.post?.subText;
  const text = videoDetails?.post?.text;
  const senderId = videoDetails?.sender?._id;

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
            style={[StyleSheet.absoluteFill, { zIndex: -1 }]}
            resizeMode={'cover'}
            repeat={true}
            paused={false}
            muted={audio ? true : false}
            onLoadStart={() => setVideoLoading(true)}
            onLoad={() => setVideoLoading(false)}
          />
        </>
      ) : (
        <Image
          source={{
            uri: getImageLink(videoDetails?.post?.media[0]?.mediaId),
          }}
          style={[StyleSheet.absoluteFill, { zIndex: -1 }]}
          resizeMode={'cover'}
        />
      )}
      <FeedItemDetailsBar
        userFirst={userFirst}
        loggedInUser={user}
        subText={text}
        caption={caption}
        navigate={navigate}
        userId1={senderId}
        users={[]}
      />
    </View>
  );
};
