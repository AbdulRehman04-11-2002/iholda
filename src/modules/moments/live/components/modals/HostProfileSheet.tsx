import React, { useEffect } from 'react';
import { Modal, Pressable, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import OtherUserProfileScreen from '../../../../profile/screens/OtherUserProfileScreen';

type HostProfileSheetProps = {
  visible: boolean;
  profileUserId: string | null;
  onClose: () => void;
};

export const HostProfileSheet = ({ visible, profileUserId, onClose }: HostProfileSheetProps) => {
  const translateY = useSharedValue(0);
  const closeThreshold = 100;

  useEffect(() => {
    if (visible) {
      translateY.value = 0;
    }
  }, [translateY, visible]);

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const panGesture = Gesture.Pan()
    .onUpdate(event => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      }
    })
    .onEnd(() => {
      if (translateY.value > closeThreshold) {
        translateY.value = withTiming(700, { duration: 180, easing: Easing.out(Easing.quad) }, done => {
          if (done) runOnJS(onClose)();
        });
        return;
      }
      translateY.value = withTiming(0, { duration: 180, easing: Easing.out(Easing.quad) });
    });

  if (!visible || !profileUserId) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-[rgba(0,0,0,0.45)]">
        <Pressable className="flex-1" onPress={onClose} />
        <Animated.View style={sheetAnimatedStyle} className="h-[88%] overflow-hidden rounded-t-[26px] bg-white">
          <GestureDetector gesture={panGesture}>
            <View className="items-center pt-2 pb-1">
              <View className="h-1.5 w-12 rounded-full bg-[#D1D5DB]" />
            </View>
          </GestureDetector>
          <OtherUserProfileScreen
            route={{ params: { profileUserId } }}
            onRequestClose={onClose}
            showRecorderControls={false}
          />
        </Animated.View>
      </View>
    </Modal>
  );
};

