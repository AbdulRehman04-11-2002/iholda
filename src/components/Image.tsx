import React, { useState } from 'react';
import { View, Image, ActivityIndicator, StyleSheet } from 'react-native';

const ImageWithLoader = ({ source, onImageLoaded, ...imageProps }: any) => {
  const [isLoading, setIsLoading] = useState(true);

  const onLoad = () => {
    setIsLoading(false);
    if (onImageLoaded) onImageLoaded();
  };

  return (
    <View style={imageProps?.style}>
      {isLoading && (
        <View style={styles?.loaderBox}>
          <ActivityIndicator size="large" color="white" style={styles.loader} />
        </View>
      )}
      <Image source={source} onLoad={onLoad} {...imageProps} style={[imageProps?.style]} />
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

export default ImageWithLoader;
