import React, { useEffect, useState } from 'react';
import { View, Image, ActivityIndicator, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Video, { ResizeMode } from 'react-native-video';
import { getVideoLink } from '../modules/moments/helpers/imageHelpers';

interface VideoProps {
  mediaId: string;
  paused?: boolean;
  isLoaded?: boolean;
  thumbnail?: boolean;
  imageThumbnail?: string | null;
  muted?: boolean;
  repeat?: boolean;
  style?: StyleProp<ViewStyle>;
  setIsLoaded?: (e: boolean) => void;
}

const VideoWithLoader = ({
  mediaId,
  isLoaded,
  paused = false,
  setIsLoaded,
  thumbnail = false,
  imageThumbnail = null,
  muted = false,
  repeat = true,
  style,
}: VideoProps) => {
  // ignore names
  const [notloading, setNotLoading] = useState(false);
  const [isVideoPaused, setIsVideoPaused] = useState(false);

  const isVideoLoaded = typeof isLoaded === 'undefined' ? notloading : isLoaded;
  console.log(mediaId, 'video')
  // useEffect(())
  console.log(imageThumbnail, 'imageThumbnail')

  return (
    <View
      style={[
        {
          width: '100%',
          height: '100%',
        },
        style,
      ]}>
      {!isVideoLoaded && (
        <View style={styles?.loaderBox}>
          <ActivityIndicator size="large" color="white" style={styles.loader} />
        </View>
      )}
      {imageThumbnail ? (
        <Image
          onLoad={() => setNotLoading(true)}
          source={{ uri: imageThumbnail }}
          style={[
            {
              width: '100%',
              height: '100%',
            },
            //@ts-ignore
            style,
          ]}
        />
      ) : (
        <Video
          muted={muted}
          source={{ uri: mediaId }}
          style={[
            {
              width: '100%',
              height: '100%',
            },
            style,
          ]}
          resizeMode={ResizeMode.COVER}
          repeat={repeat}
          playWhenInactive
          paused={thumbnail ? isVideoPaused : paused}
          onLoad={() => {
            if (typeof setIsLoaded === 'undefined') {
              setNotLoading(true);
            } else {
              setIsLoaded(true);
            }
            if (thumbnail) {
              setTimeout(() => {
                setIsVideoPaused(true);
              }, 500);
            }
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderBox: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999999,
  },
  loader: {},
});

export default VideoWithLoader;
