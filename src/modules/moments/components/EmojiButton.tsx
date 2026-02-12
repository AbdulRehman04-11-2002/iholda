import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, StyleSheet, TouchableOpacity, View } from 'react-native';

type EmojiButtonProps = {
  source: any;
  emoji: string;
  replayKey?: number | null;
  onSendEmoji?: (emoji: string) => void;
  showButton?: boolean;
};

const EmojiButton = ({
  source,
  emoji,
  replayKey,
  onSendEmoji,
  showButton = true,
}: EmojiButtonProps) => {
  const translateYAnim = useRef(new Animated.Value(0)).current;
  const translateXAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const [isAnimating, setIsAnimating] = useState(false);

  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;

  const startAnimation = () => {
    setIsAnimating(true);

    const randomX = Math.random() * (screenWidth - 50);
    Animated.parallel([
      Animated.timing(translateYAnim, {
        toValue: -screenHeight,
        duration: 2500,
        useNativeDriver: true,
      }),
      Animated.timing(translateXAnim, {
        toValue: randomX - screenWidth / 2,
        duration: 2500,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 2500,
        useNativeDriver: true,
      }),
    ]).start(() => {
      translateYAnim.setValue(0);
      translateXAnim.setValue(0);
      opacityAnim.setValue(1);
      setIsAnimating(false);
    });
  };

  useEffect(() => {
    if (replayKey) {
      startAnimation();
    }
  }, [replayKey]);

  return (
    <View style={styles.container}>
      {showButton ? (
        <TouchableOpacity
          onPress={() => {
            startAnimation();
            onSendEmoji?.(emoji);
          }}
          style={styles.touchable}
        >
          <Image source={source} style={styles.staticImage} />
        </TouchableOpacity>
      ) : null}
      {isAnimating ? (
        <Animated.View
          style={[
            styles.animatedImage,
            {
              transform: [{ translateY: translateYAnim }, { translateX: translateXAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          <Image source={source} style={styles.staticImage} />
        </Animated.View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  touchable: {
    zIndex: 1,
  },
  staticImage: {
    width: 30,
    height: 30,
  },
  animatedImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 2,
  },
});

export default EmojiButton;
