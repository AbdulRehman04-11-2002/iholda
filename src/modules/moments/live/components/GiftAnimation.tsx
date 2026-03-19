import React, { useEffect } from 'react';
import { Image, Text, useWindowDimensions, View } from 'react-native';
import LottieView from 'lottie-react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import type { LiveGiftEvent } from '../domain/types';
import { getGiftAnimationSource } from '../constants/gifts';

// ─── Animation timing ─────────────────────────────────────────────────────────
const ENTER_MS = 600;
const HOLD_MS  = 3600;
const EXIT_MS  = 350;
const ease     = Easing.out(Easing.cubic);

// ─── Props ────────────────────────────────────────────────────────────────────
type Props = {
  event: LiveGiftEvent;
  onDismiss: () => void;
};

// ─── Component ────────────────────────────────────────────────────────────────
export const GiftAnimation = ({ event, onDismiss }: Props) => {
  const { height: screenHeight } = useWindowDimensions();

  const translateY    = useSharedValue(screenHeight * 0.4);
  const scale         = useSharedValue(0.15);
  const opacity       = useSharedValue(0);
  const bannerX       = useSharedValue(-300);
  const bannerOpacity = useSharedValue(0);

  useEffect(() => {
    translateY.value    = screenHeight * 0.4;
    scale.value         = 0.15;
    opacity.value       = 0;
    bannerX.value       = -300;
    bannerOpacity.value = 0;

    translateY.value    = withTiming(0, { duration: ENTER_MS, easing: ease });
    scale.value         = withSequence(
      withTiming(1.35, { duration: ENTER_MS, easing: Easing.out(Easing.back(1.3)) }),
      withDelay(HOLD_MS, withTiming(1.5, { duration: EXIT_MS })),
    );
    bannerX.value       = withTiming(0, { duration: ENTER_MS, easing: ease });

    opacity.value = withSequence(
      withTiming(1, { duration: ENTER_MS * 0.5 }),
      withDelay(
        HOLD_MS,
        withTiming(0, { duration: EXIT_MS }, finished => {
          if (finished) runOnJS(onDismiss)();
        }),
      ),
    );
    bannerOpacity.value = withSequence(
      withTiming(1, { duration: ENTER_MS * 0.5 }),
      withDelay(HOLD_MS, withTiming(0, { duration: EXIT_MS })),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event]);

  const giftStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  const bannerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: bannerX.value }],
    opacity: bannerOpacity.value,
  }));

  const giftAnimationSource = getGiftAnimationSource(event.gift);

  return (
    <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
      <Animated.View style={giftStyle}>
        <View style={{ width: 130, height: 130, alignItems: 'center', justifyContent: 'center' }}>
          <LottieView
            source={giftAnimationSource as any}
            autoPlay
            loop={false}
            style={{ width: 130, height: 130 }}
          />
        </View>
      </Animated.View>

      <Animated.View
        className="absolute bottom-[140px] left-3 flex-row items-center rounded-[46px] py-1.5 px-2.5 gap-2"
        style={[bannerStyle, { backgroundColor: '#272727CC' }]}
      >
        {event.sender.photo ? (
          <Image source={{ uri: event.sender.photo }} className="w-8 h-8 rounded-full" />
        ) : (
          <View className="w-8 h-8 rounded-full bg-[#444444]" />
        )}
        <View>
          <Text className="text-white text-sm font-semibold">{event.sender.name}</Text>
          <Text className="text-[#9A9A9A] text-[11px]">Sent a gift</Text>
        </View>
      </Animated.View>
    </View>
  );
};
