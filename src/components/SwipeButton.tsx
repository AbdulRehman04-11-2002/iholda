import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolate,
  runOnJS,
} from 'react-native-reanimated';
import { useState } from 'react';
import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';
import AntDesign from 'react-native-vector-icons/AntDesign';

const BUTTON_WIDTH = (SCREEN_WIDTH * 2) / 3 - 50;
const BUTTON_HEIGHT = 50;
const BUTTON_PADDING = 10;
const SWIPEABLE_DIMENSIONS = BUTTON_HEIGHT * 2 - 2 * BUTTON_PADDING;

const H_WAVE_RANGE = SWIPEABLE_DIMENSIONS + 2 * BUTTON_PADDING;
const H_SWIPE_RANGE = BUTTON_WIDTH - 2 * BUTTON_PADDING - SWIPEABLE_DIMENSIONS;

const SwipeButton = ({ onToggle }: any) => {
  // Animated value for X translation
  const X = useSharedValue(0);
  // Toggled State
  const [toggled, setToggled] = useState(false);
  const toggledRef = useSharedValue(false);

  const handleComplete = (isToggled: boolean) => {
    if (isToggled !== toggled) {
      setToggled(isToggled);
      toggledRef.value = isToggled;
      onToggle(isToggled);
      setTimeout(() => {
        resetSwipe();
      }, 2000);
    }
  };

  const resetSwipe = () => {
    X.value = withSpring(0);
    setToggled(false);
    toggledRef.value = false;
  };

  // Gesture Handler using new Gesture API
  const panGesture = Gesture.Pan()
    .onStart(() => {
      // nothing needed on start, we read toggledRef in onUpdate
    })
    .onUpdate((e) => {
      let newValue;
      if (toggledRef.value) {
        newValue = H_SWIPE_RANGE + e.translationX;
      } else {
        newValue = e.translationX;
      }

      if (newValue >= 0 && newValue <= H_SWIPE_RANGE) {
        X.value = newValue;
      }
    })
    .onEnd(() => {
      if (X.value < BUTTON_WIDTH / 2 - SWIPEABLE_DIMENSIONS / 2) {
        X.value = withSpring(0);
        runOnJS(handleComplete)(false);
      } else {
        X.value = withSpring(H_SWIPE_RANGE);
        runOnJS(handleComplete)(true);
      }
    });

  const InterpolateXInput = [0, H_SWIPE_RANGE];
  const AnimatedStyles = {
    swipeCont: useAnimatedStyle(() => {
      return {};
    }),
    colorWave: useAnimatedStyle(() => {
      return {
        width: H_WAVE_RANGE + X.value,

        opacity: interpolate(X.value, InterpolateXInput, [0, 1]),
      };
    }),
    swipeable: useAnimatedStyle(() => {
      return {
        transform: [{ translateX: X.value }],
      };
    }),
    swipeText: useAnimatedStyle(() => {
      return {
        opacity: interpolate(X.value, InterpolateXInput, [0.7, 0], Extrapolate.CLAMP),
        transform: [
          {
            translateX: interpolate(
              X.value,
              InterpolateXInput,
              [0, BUTTON_WIDTH / 2 - SWIPEABLE_DIMENSIONS],
              Extrapolate.CLAMP
            ),
          },
        ],
      };
    }),
  };

  return (
    <Animated.View style={[styles.swipeCont, AnimatedStyles.swipeCont]}>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.swipeable, AnimatedStyles.swipeable]}>
          <View
            style={{
              marginTop: 'auto',
              marginBottom: 'auto',
              flexDirection: 'row',
              justifyContent: 'center',
              alignContent: 'center',
            }}
          >
            <Text
              style={{
                fontSize: 8,
                color: '#000',
              }}
            >
              Swipe to order
            </Text>
            <AntDesign name="right" color="#000" size={10} />
          </View>
        </Animated.View>
      </GestureDetector>
      <Animated.View style={[styles.swipeText, AnimatedStyles.swipeText]}>
        <Image
          style={{ marginLeft: -12 }}
          source={{ uri: 'https://picsum.photos/200' }}
          className="w-[25px] h-[25px] rounded-full"
        />
        <Image
          style={{ marginLeft: -12 }}
          source={{ uri: 'https://picsum.photos/200' }}
          className="w-[25px] h-[25px] rounded-full"
        />
        <Image
          style={{ marginLeft: -12 }}
          source={{ uri: 'https://picsum.photos/200' }}
          className="w-[25px] h-[25px] rounded-full"
        />
        <Text
          style={{
            color: '#fff',
            fontWeight: 'bold',
            marginHorizontal: 5,
          }}
        >
          + 14
        </Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  swipeCont: {
    height: BUTTON_HEIGHT,
    width: BUTTON_WIDTH,
    backgroundColor: '#000',
    borderRadius: BUTTON_HEIGHT,
    padding: BUTTON_PADDING,
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#00F635',
  },
  colorWave: {
    position: 'absolute',
    left: 0,
    height: BUTTON_HEIGHT,
    borderRadius: BUTTON_HEIGHT,
  },
  swipeable: {
    position: 'absolute',
    left: BUTTON_PADDING,
    height: SWIPEABLE_DIMENSIONS / 2,
    width: SWIPEABLE_DIMENSIONS,
    borderRadius: SWIPEABLE_DIMENSIONS,
    zIndex: 3,
    backgroundColor: '#00F635',
  },
  swipeText: {
    flexDirection: 'row',
    zIndex: 2,
  },
});

export default SwipeButton;
