import React, { useEffect } from 'react';
import { Image, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { SvgProps } from 'react-native-svg';

import type { LiveGiftEvent } from '../domain/types';

// ─── SVG imports ─────────────────────────────────────────────────────────────
import AppleSvg            from '../../../../../assets/livegiftsvgs/Apple.svg';
import IceCreamSvg         from '../../../../../assets/livegiftsvgs/icecream.svg';
import IceCreamConeSvg     from '../../../../../assets/livegiftsvgs/icecreamcone.svg';
import RoseSvg             from '../../../../../assets/livegiftsvgs/Rose.svg';
import MoneyGunSvg         from '../../../../../assets/livegiftsvgs/moneygun.svg';
import BigMoneyGunSvg      from '../../../../../assets/livegiftsvgs/bigmoneygun.svg';
import MuscleSvg           from '../../../../../assets/livegiftsvgs/Muscle.svg';
import LoveAndKissesSvg    from '../../../../../assets/livegiftsvgs/Loveandkisses.svg';
import ClapSvg             from '../../../../../assets/livegiftsvgs/clap.svg';
import PeaceSvg            from '../../../../../assets/livegiftsvgs/Peace.svg';
import ToastSvg            from '../../../../../assets/livegiftsvgs/Toast.svg';
import RosesSvg            from '../../../../../assets/livegiftsvgs/roses.svg';
import MarryMeSvg          from '../../../../../assets/livegiftsvgs/marryme.svg';
import MoneyPotSvg         from '../../../../../assets/livegiftsvgs/moneypot.svg';
import CakeSvg             from '../../../../../assets/livegiftsvgs/Cake.svg';
import DonutSvg            from '../../../../../assets/livegiftsvgs/donut.svg';
import CrownSvg            from '../../../../../assets/livegiftsvgs/Crown.svg';
import AnimatedHeartSvg    from '../../../../../assets/livegiftsvgs/animatedheart.svg';
import KissSvg             from '../../../../../assets/livegiftsvgs/Kiss.svg';
import ClappingSvg         from '../../../../../assets/livegiftsvgs/Clapping.svg';
import ToastOfLoveSvg      from '../../../../../assets/livegiftsvgs/toastoflove.svg';
import RoseInMouthSvg      from '../../../../../assets/livegiftsvgs/roseinmouth.svg';
import RoseTeddySvg        from '../../../../../assets/livegiftsvgs/roseteddy.svg';
import LoveBouquetSvg      from '../../../../../assets/livegiftsvgs/lovebouqet.svg';
import PrincessSvg         from '../../../../../assets/livegiftsvgs/princess.svg';
import BuffetSvg           from '../../../../../assets/livegiftsvgs/buffet.svg';
import ChampagneFireworkSvg from '../../../../../assets/livegiftsvgs/champagnefirework.svg';
import HeartFireworkSvg    from '../../../../../assets/livegiftsvgs/heartfirework.svg';
import GetRichSvg          from '../../../../../assets/livegiftsvgs/getrich.svg';
import MoneyMachineSvg     from '../../../../../assets/livegiftsvgs/moneymachine.svg';
import SweetRoseSvg        from '../../../../../assets/livegiftsvgs/sweetrose.svg';
import GoldenStarSvg       from '../../../../../assets/livegiftsvgs/goldenstar.svg';
import DeclarationOfLoveSvg from '../../../../../assets/livegiftsvgs/declarationoflove.svg';
import NikorjuElephantSvg  from '../../../../../assets/livegiftsvgs/nikorjuelephant.svg';
import SuperEagleSvg       from '../../../../../assets/livegiftsvgs/supereagle.svg';
import AfricanHolidaySvg   from '../../../../../assets/livegiftsvgs/africanholiday.svg';
import SportsCarSvg        from '../../../../../assets/livegiftsvgs/sportscar.svg';
import LionSvg             from '../../../../../assets/livegiftsvgs/lion.svg';
import HypersonicSvg       from '../../../../../assets/livegiftsvgs/hypersonic.svg';
import WhiteDragonSvg      from '../../../../../assets/livegiftsvgs/whitedragon.svg';
import LionCastleSvg       from '../../../../../assets/livegiftsvgs/lioncastle.svg';
import TigerTempleSvg      from '../../../../../assets/livegiftsvgs/tigertemple.svg';
import MilitaryAllianceSvg from '../../../../../assets/livegiftsvgs/militaryalliance.svg';

// ─── Types ────────────────────────────────────────────────────────────────────
type IconComponent = React.ComponentType<SvgProps>;

// ─── Gift → icon map ──────────────────────────────────────────────────────────
const GIFT_ICON_MAP: Record<string, IconComponent> = {
  'apples':              AppleSvg,
  'ice cream':           IceCreamSvg,
  'ice cream cone':      IceCreamConeSvg,
  'rose':                RoseSvg,
  'money gun':           MoneyGunSvg,
  'big money gun':       BigMoneyGunSvg,
  'muscle emoji':        MuscleSvg,
  'i love you kisses':   LoveAndKissesSvg,
  'clap':                ClapSvg,
  'peace':               PeaceSvg,
  'toast':               ToastSvg,
  'bouquet':             RosesSvg,
  'marry me':            MarryMeSvg,
  'money pot':           MoneyPotSvg,
  'cake':                CakeSvg,
  'donut':               DonutSvg,
  'crown':               CrownSvg,
  'animated heart':      AnimatedHeartSvg,
  'kiss':                KissSvg,
  'clapping emoji':      ClappingSvg,
  'toast of love':       ToastOfLoveSvg,
  'rose in mouth':       RoseInMouthSvg,
  'rose teddy':          RoseTeddySvg,
  'love bouquet':        LoveBouquetSvg,
  'princess':            PrincessSvg,
  'buffet':              BuffetSvg,
  'champagne fireworks': ChampagneFireworkSvg,
  'heart fireworks':     HeartFireworkSvg,
  'get rich':            GetRichSvg,
  'money machine':       MoneyMachineSvg,
  'sweet rose':          SweetRoseSvg,
  'golden star':         GoldenStarSvg,
  'declaration of love': DeclarationOfLoveSvg,
  'njorku elephant':     NikorjuElephantSvg,
  'super eagle':         SuperEagleSvg,
  'african holidays':    AfricanHolidaySvg,
  'sports car':          SportsCarSvg,
  'lion':                LionSvg,
  'hypersonic':          HypersonicSvg,
  'white dragon':        WhiteDragonSvg,
  'lion castle':         LionCastleSvg,
  'tiger temple':        TigerTempleSvg,
  'military alliance':   MilitaryAllianceSvg,
};

// ─── Animation timing ─────────────────────────────────────────────────────────
const ENTER_MS = 600;
const HOLD_MS  = 2000;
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

  const GiftIcon: IconComponent = GIFT_ICON_MAP[event.gift] ?? AppleSvg;

  return (
    <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
      <Animated.View style={giftStyle}>
        <View style={{ width: 130, height: 130, alignItems: 'center', justifyContent: 'center' }}>
          <GiftIcon width={130} height={130} />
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
