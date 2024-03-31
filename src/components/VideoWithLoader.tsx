import React, { useState } from 'react';
import { View, Image, ActivityIndicator, StyleSheet } from 'react-native';
import Video, { VideoProperties } from 'react-native-video';
import { getVideoLink } from '../modules/moments/helpers/imageHelpers';

interface VideoProps {
  mediaId: string;
  paused: boolean;
  isLoaded: boolean;
  setIsLoaded: (e: boolean) => void;
}

const VideoWithLoader = ({ mediaId, isLoaded, setIsLoaded, ...videoProps }: VideoProps) => {

  return (
    <View
      style={{
        width: '100%',
        height: '100%',
      }}>
      {!isLoaded && (
        <View style={styles?.loaderBox}>
          <ActivityIndicator size="large" color="white" style={styles.loader} />
        </View>
      )}
      <Video
        source={{ uri: getVideoLink(mediaId) }}
        style={{
          width: '100%',
          height: '100%',
        }}
        resizeMode="cover"
        repeat={true}
        playWhenInactive
        paused={videoProps.paused}
        onLoad={() => setIsLoaded(true)}
      />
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
