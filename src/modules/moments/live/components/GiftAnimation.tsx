import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Text, useWindowDimensions, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import AppleSvg from '../../../../../assets/svg/Apple.svg';
import GrapesSvg from '../../../../../assets/svg/Grapes.svg';
import KiwiSvg from '../../../../../assets/svg/Kiwi.svg';
import StrawberrySvg from '../../../../../assets/svg/Strawberry.svg';
import type { LiveGiftEvent } from '../domain/types';

type GiftSvgComponent = React.FC<SvgProps>;

const GIFT_SVG_MAP: Record<string, GiftSvgComponent> = {
  apple: AppleSvg,
  kiwi: KiwiSvg,
  grapes: GrapesSvg,
  strawberry: StrawberrySvg,
};

const ENTER_MS = 500;
const HOLD_MS = 2200;
const EXIT_MS = 350;

type Props = {
  event: LiveGiftEvent;
  onDismiss: () => void;
};

export const GiftAnimation = ({ event, onDismiss }: Props) => {
  const { height: screenHeight } = useWindowDimensions();

  const translateY = useRef(new Animated.Value(screenHeight * 0.35)).current;
  const scale = useRef(new Animated.Value(0.25)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const bannerX = useRef(new Animated.Value(-280)).current;
  const bannerOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    translateY.setValue(screenHeight * 0.35);
    scale.setValue(0.25);
    opacity.setValue(0);
    bannerX.setValue(-280);
    bannerOpacity.setValue(0);

    const timing = (
      value: Animated.Value,
      toValue: number,
      duration: number,
      easing?: (t: number) => number
    ) =>
      Animated.timing(value, {
        toValue,
        duration,
        easing: easing ?? Easing.linear,
        useNativeDriver: true,
      });

    Animated.sequence([
      Animated.parallel([
        timing(translateY, 0, ENTER_MS, Easing.out(Easing.cubic)),
        timing(scale, 1, ENTER_MS, Easing.out(Easing.back(1.2))),
        timing(opacity, 1, ENTER_MS * 0.6),
        timing(bannerX, 0, ENTER_MS, Easing.out(Easing.cubic)),
        timing(bannerOpacity, 1, ENTER_MS * 0.6),
      ]),
      Animated.delay(HOLD_MS),
      Animated.parallel([
        timing(opacity, 0, EXIT_MS),
        timing(bannerOpacity, 0, EXIT_MS),
        timing(scale, 1.15, EXIT_MS),
      ]),
    ]).start(({ finished }) => {
      if (finished) onDismiss();
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event]);

  const GiftIcon: GiftSvgComponent = GIFT_SVG_MAP[event.gift] ?? AppleSvg;

  return (
    <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
      {/* Gift SVG – rises from bottom and grows */}
      <Animated.View style={{ transform: [{ translateY }, { scale }], opacity }}>
        <GiftIcon width={120} height={120} />
      </Animated.View>

      {/* Sender banner – slides in from left */}
      <Animated.View
        className="absolute bottom-[140px] left-3 flex-row items-center rounded-[46px] py-1.5 px-2.5 gap-2"
        style={{
          transform: [{ translateX: bannerX }],
          opacity: bannerOpacity,
          backgroundColor: '#272727CC',
        }}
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
