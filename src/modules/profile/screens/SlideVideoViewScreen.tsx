import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  BackHandler,
  ActivityIndicator,
  AppState,
  Dimensions,
} from 'react-native';
import Video, { ResizeMode } from 'react-native-video';
import Header from '../../../components/Header/Header';
import FeedItemDetailsBar from '../../feed/components/FeedItemDetailsBar';
import { getImageLink, getVideoLink, getAudioLink } from '../../moments/helpers/imageHelpers';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { NavigationProp } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import FeedItemIndex from '../../feed/components/FeedItemIndex';

const audioRecorderPlayer = new AudioRecorderPlayer();
const { width, height } = Dimensions.get('window');

export const SlideViewScreen = ({ route, navigation }) => {
  const { navigate, goBack } = useAppNavigation<NavigationProp<any>>();
  const { videoDetails } = route.params;
  const { user } = useSelector(userSelector);
  const [videoLoading, setVideoLoading] = useState(true);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const audio = videoDetails?.post?.audio;
  const isAudioPlayingRef = useRef(isAudioPlaying);

  useEffect(() => {
    isAudioPlayingRef.current = isAudioPlaying;
  }, [isAudioPlaying]);

  const startPlayback = async () => {
    console.log(audio, 'audio')
    const audioUri = getAudioLink(audio.mediaId);
    if (audioUri) {
      await audioRecorderPlayer.startPlayer(audioUri);
      audioRecorderPlayer.addPlayBackListener(e => {
        if (e.currentPosition === e.duration) {
          stopAudio();
        }
      });
      setIsAudioPlaying(true);
    }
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

  const renderMedia = ({ item }) => {
    console.log('itemShow', item);
  
    // Ensure item is not null/undefined and has a mediaId
    if (!item || typeof item.mediaId !== 'string' || !item.mediaId.trim()) {
      console.warn('Skipping invalid media item:', item);
      return null;
    }
  
    if (item.mediaType?.startsWith('video')) {
      const videoUri = item.mediaId.startsWith('http') 
        ? item.mediaId 
        : getVideoLink(item.mediaId);
  
      return (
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
            source={{ uri: videoUri }}
            style={{ width, height }}
            resizeMode={ResizeMode.COVER}
            repeat
            paused={false}
            muted={audio ? true : false}
            onLoadStart={() => setVideoLoading(true)}
            onLoad={() => setVideoLoading(false)}
          />
        </>
      );
    }
  
    // Image fallback
    const imageUri = item.mediaId.startsWith('http')
      ? item.mediaId
      : getImageLink(item.mediaId);
  
    if (!imageUri) {
      console.warn('Invalid image URI, skipping item:', item);
      return null;
    }
  
    return (
      <Image
        source={{ uri: imageUri }}
        style={{ width, height }}
        resizeMode="cover"
      />
    );
  };
  

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50,
  };

  return (
    <View className="flex-1 bg-black">
      <View className="mx-4 my-5">
        <Header showBackIcon backIconColor="#FFFFFF" />
        <View className="flex-row space-x-2 self-center items-center absolute top-4 z-[99999999]">
          <FeedItemIndex indexCount={videoDetails?.post?.media.length} activeIndex={activeIndex} />
        </View>
      </View>
      <FlatList
        data={Array.isArray(videoDetails?.post?.media) ? videoDetails?.post?.media : []}
        renderItem={renderMedia}
        keyExtractor={(item, index) => index.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={StyleSheet.absoluteFill}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
      />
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