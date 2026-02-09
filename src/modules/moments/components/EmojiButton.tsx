import React, { useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, Image, Animated, Dimensions, StyleSheet } from 'react-native';
import socketService from '../../../services/client/Socket';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { SOCKET_EVENTS, socketEvent } from '../../../services/socket/events';

const EmojiButton = ({ source, emoji }: any) => {
  const { user }: any = useSelector(userSelector);
  const { channelName } = useSelector((state: any) => state.goLive);
  const translateYAnim = useRef(new Animated.Value(0)).current;
  const translateXAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const [emojiName, setEmojiName] = useState('');
  const [socketEmojiSource, setSocketEmojiSource] = useState<any>(null);
  const [isAnimating, setIsAnimating] = useState(false); // State to control visibility

  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;

  const emojiMap = {
    heart_eyes: require('../../../../assets/images/love.png'),
    rofl: require('../../../../assets/images/laugh.png'),
    fire: require('../../../../assets/images/fire.png'),
    kiss: require('../../../../assets/images/kiss.png'),
    mute: require('../../../../assets/images/sound.png'),
    hands_up: require('../../../../assets/images/sound.png'),
    heart_hands: require('../../../../assets/images/heart.png'),
  };

  useEffect(() => {
    return socketService.on(socketEvent.emojiStreamForChannel(channelName), handleEmojiStream);
  }, [channelName]);

  const handleEmojiStream = (data: any) => {
    setEmojiName(data.emoji);
    setSocketEmojiSource(emojiMap[data.emoji]);
    startAnimation(true);
  };

  const startAnimation = (isSocketListen: boolean = false) => {
    setIsAnimating(true); // Start animation

    const randomX = Math.random() * (screenWidth - 50);
    Animated.parallel([
      Animated.timing(translateYAnim, {
        toValue: -screenHeight,
        duration: 3000,
        useNativeDriver: true,
      }),
      Animated.timing(translateXAnim, {
        toValue: randomX - screenWidth / 2,
        duration: 3000,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 3000,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Reset values after animation completes
      translateYAnim.setValue(0);
      translateXAnim.setValue(0);
      opacityAnim.setValue(1);
      setIsAnimating(false); // Hide the animated emoji
    });

    if (!isSocketListen) {
      const socketData = {
        userId: user?._id,
        channel: channelName,
        emoji,
      };
      console.log('🚀 ~ handleEmojisStream ~ socketData:', socketData);
      socketService.emit(SOCKET_EVENTS.EMOJI_STREAM, socketData);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => startAnimation(false)} style={styles.touchable}>
        <Image source={source} style={styles.staticImage} />
      </TouchableOpacity>
      {isAnimating && ( // Conditionally render the animated emoji
        <Animated.View
          style={[
            styles.animatedImage,
            {
              transform: [{ translateY: translateYAnim }, { translateX: translateXAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          <Image source={socketEmojiSource || source} style={styles.staticImage} />
        </Animated.View>
      )}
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
