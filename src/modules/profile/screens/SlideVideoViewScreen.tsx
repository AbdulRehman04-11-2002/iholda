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
import Sound from 'react-native-sound';
import FeedItemIndex from '../../feed/components/FeedItemIndex';

Sound.setCategory('Playback');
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
  const soundRef = useRef<Sound | null>(null);

  useEffect(() => {
    isAudioPlayingRef.current = isAudioPlaying;
  }, [isAudioPlaying]);

  const startPlayback = async () => {
    console.log(audio, 'audio')
    // Only attempt to play audio if it exists and has a mediaId
    if (audio && audio.mediaId) {
      const audioUri = getAudioLink(audio.mediaId);
      if (audioUri) {
        soundRef.current = new Sound(audioUri, '', (error) => {
          if (error) {
            console.error('Failed to load audio', error);
            return;
          }
          soundRef.current?.play((success) => {
            if (success) {
              setIsAudioPlaying(false);
              soundRef.current?.release();
              soundRef.current = null;
            }
          });
          setIsAudioPlaying(true);
        });
      }
    }
  };

  const stopAudio = async () => {
    if (soundRef.current) {
      soundRef.current.stop(() => {
        soundRef.current?.release();
        soundRef.current = null;
      });
    }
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
    avatar: videoDetails?.sender?.photo?.mediaId ? {
      mediaId: videoDetails?.sender?.photo?.mediaId,
      mediaType: videoDetails?.sender?.photo?.mediaType,
    } : null,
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

  const renderMedia = ({ item, index }) => {
    // Add additional logging for debugging
    console.log('Rendering media item:', index, item);
    
    // Early return if item is invalid
    if (!item || typeof item !== 'object') {
      console.warn('Invalid media item at index', index);
      return null;
    }
  
    // Handle video media type
    if (item.mediaType && item.mediaType.startsWith('video') && item.mediaId) {
      let videoUri;
      
      try {
        videoUri = item.mediaId.startsWith('http') 
          ? item.mediaId 
          : getVideoLink(item.mediaId);
      } catch (error) {
        console.error('Error processing video URI:', error);
        return null;
      }
      
      if (!videoUri) {
        console.warn('Invalid video URI for item:', item);
        return null;
      }
  
      return (
        <View style={{ width, height, backgroundColor: 'black' }}>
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
            onError={(e) => {
              console.error('Video loading error:', e);
              setVideoLoading(false);
            }}
          />
        </View>
      );
    }
    
    // Handle image media type
    if (item.mediaId) {
      let imageUri;
      
      try {
        imageUri = item.mediaId.startsWith('http')
          ? item.mediaId
          : getImageLink(item.mediaId);
      } catch (error) {
        console.error('Error processing image URI:', error);
        return null;
      }
      
      if (!imageUri) {
        console.warn('Invalid image URI for item:', item);
        return null;
      }
  
      return (
        <View style={{ width, height, backgroundColor: 'black' }}>
          <Image
            source={{ uri: imageUri }}
            style={{ width, height }}
            resizeMode="cover"
            onError={(e) => console.error('Image loading error:', e.nativeEvent.error)}
          />
        </View>
      );
    }
    
    // Fallback for invalid items
    console.warn('Media item has no valid mediaId:', item);
    return (
      <View style={{ width, height, backgroundColor: 'black', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: 'white' }}>Media not available</Text>
      </View>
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

  // Handle the case where media might be undefined or empty
  const mediaItems = Array.isArray(videoDetails?.post?.media) ? videoDetails.post.media : [];

  return (
    <View className="flex-1 bg-black">
      <View className="mx-4 my-5">
        <Header showBackIcon backIconColor="#FFFFFF" />
        <View className="flex-row space-x-2 self-center items-center absolute top-4 z-[99999999]">
          <FeedItemIndex indexCount={mediaItems.length} activeIndex={activeIndex} />
        </View>
      </View>
      <FlatList
        data={mediaItems}
        renderItem={renderMedia}
        keyExtractor={(item, index) => `media-item-${index}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={StyleSheet.absoluteFill}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        ListEmptyComponent={() => (
          <View style={{ width, height, backgroundColor: 'black', justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: 'white' }}>No media available</Text>
          </View>
        )}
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