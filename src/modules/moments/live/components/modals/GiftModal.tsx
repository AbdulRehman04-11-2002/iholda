import React, { memo, useState, useCallback, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, FlatList,
  useWindowDimensions,
} from 'react-native';
import Modal from 'react-native-modal';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import type { SvgProps } from 'react-native-svg';

import CowriesSvg from '../../../../../../assets/svg/Cowries.svg';
import { RechargeModal } from './RechargeModal';
import { LIVE_GIFT_ITEMS, type LiveGiftItem } from '../../constants/gifts';
import AppleSvg from '../../../../../../assets/livegiftsvgs/Apple.svg';
import IceCreamSvg from '../../../../../../assets/livegiftsvgs/icecream.svg';
import IceCreamConeSvg from '../../../../../../assets/livegiftsvgs/icecreamcone.svg';
import RoseSvg from '../../../../../../assets/livegiftsvgs/Rose.svg';
import MoneyGunSvg from '../../../../../../assets/livegiftsvgs/moneygun.svg';
import BigMoneyGunSvg from '../../../../../../assets/livegiftsvgs/bigmoneygun.svg';
import MuscleSvg from '../../../../../../assets/livegiftsvgs/Muscle.svg';
import LoveAndKissesSvg from '../../../../../../assets/livegiftsvgs/Loveandkisses.svg';
import ClapSvg from '../../../../../../assets/livegiftsvgs/clap.svg';
import PeaceSvg from '../../../../../../assets/livegiftsvgs/Peace.svg';
import ToastSvg from '../../../../../../assets/livegiftsvgs/Toast.svg';
import RosesSvg from '../../../../../../assets/livegiftsvgs/roses.svg';
import MarryMeSvg from '../../../../../../assets/livegiftsvgs/marryme.svg';
import MoneyPotSvg from '../../../../../../assets/livegiftsvgs/moneypot.svg';
import CakeSvg from '../../../../../../assets/livegiftsvgs/Cake.svg';
import DonutSvg from '../../../../../../assets/livegiftsvgs/donut.svg';
import CrownSvg from '../../../../../../assets/livegiftsvgs/Crown.svg';
import AnimatedHeartSvg from '../../../../../../assets/livegiftsvgs/animatedheart.svg';
import KissSvg from '../../../../../../assets/livegiftsvgs/Kiss.svg';
import ClappingSvg from '../../../../../../assets/livegiftsvgs/Clapping.svg';
import ToastOfLoveSvg from '../../../../../../assets/livegiftsvgs/toastoflove.svg';
import RoseInMouthSvg from '../../../../../../assets/livegiftsvgs/roseinmouth.svg';
import RoseTeddySvg from '../../../../../../assets/livegiftsvgs/roseteddy.svg';
import LoveBouquetSvg from '../../../../../../assets/livegiftsvgs/lovebouqet.svg';
import PrincessSvg from '../../../../../../assets/livegiftsvgs/princess.svg';
import BuffetSvg from '../../../../../../assets/livegiftsvgs/buffet.svg';
import ChampagneFireworkSvg from '../../../../../../assets/livegiftsvgs/champagnefirework.svg';
import HeartFireworkSvg from '../../../../../../assets/livegiftsvgs/heartfirework.svg';
import GetRichSvg from '../../../../../../assets/livegiftsvgs/getrich.svg';
import MoneyMachineSvg from '../../../../../../assets/livegiftsvgs/moneymachine.svg';
import SweetRoseSvg from '../../../../../../assets/livegiftsvgs/sweetrose.svg';
import GoldenStarSvg from '../../../../../../assets/livegiftsvgs/goldenstar.svg';
import DeclarationOfLoveSvg from '../../../../../../assets/livegiftsvgs/declarationoflove.svg';
import NikorjuElephantSvg from '../../../../../../assets/livegiftsvgs/nikorjuelephant.svg';
import SuperEagleSvg from '../../../../../../assets/livegiftsvgs/supereagle.svg';
import AfricanHolidaySvg from '../../../../../../assets/livegiftsvgs/africanholiday.svg';
import SportsCarSvg from '../../../../../../assets/livegiftsvgs/sportscar.svg';
import LionSvg from '../../../../../../assets/livegiftsvgs/lion.svg';
import HypersonicSvg from '../../../../../../assets/livegiftsvgs/hypersonic.svg';
import WhiteDragonSvg from '../../../../../../assets/livegiftsvgs/whitedragon.svg';
import LionCastleSvg from '../../../../../../assets/livegiftsvgs/lioncastle.svg';
import TigerTempleSvg from '../../../../../../assets/livegiftsvgs/tigertemple.svg';
import MilitaryAllianceSvg from '../../../../../../assets/livegiftsvgs/militaryalliance.svg';

// ─── Constants ────────────────────────────────────────────────────────────────
const NUM_COLUMNS = 4;
const CARD_GAP = 6;
type IconComponent = React.ComponentType<SvgProps>;

const GIFT_ICON_MAP: Record<string, IconComponent> = {
  apples: AppleSvg,
  'ice cream': IceCreamSvg,
  'ice cream cone': IceCreamConeSvg,
  rose: RoseSvg,
  'money gun': MoneyGunSvg,
  'big money gun': BigMoneyGunSvg,
  'muscle emoji': MuscleSvg,
  'i love you kisses': LoveAndKissesSvg,
  clap: ClapSvg,
  peace: PeaceSvg,
  toast: ToastSvg,
  bouquet: RosesSvg,
  'marry me': MarryMeSvg,
  'money pot': MoneyPotSvg,
  cake: CakeSvg,
  donut: DonutSvg,
  crown: CrownSvg,
  'animated heart': AnimatedHeartSvg,
  kiss: KissSvg,
  'clapping emoji': ClappingSvg,
  'toast of love': ToastOfLoveSvg,
  'rose in mouth': RoseInMouthSvg,
  'rose teddy': RoseTeddySvg,
  'love bouquet': LoveBouquetSvg,
  princess: PrincessSvg,
  buffet: BuffetSvg,
  'champagne fireworks': ChampagneFireworkSvg,
  'heart fireworks': HeartFireworkSvg,
  'get rich': GetRichSvg,
  'money machine': MoneyMachineSvg,
  'sweet rose': SweetRoseSvg,
  'golden star': GoldenStarSvg,
  'declaration of love': DeclarationOfLoveSvg,
  'njorku elephant': NikorjuElephantSvg,
  'super eagle': SuperEagleSvg,
  'african holidays': AfricanHolidaySvg,
  'sports car': SportsCarSvg,
  lion: LionSvg,
  hypersonic: HypersonicSvg,
  'white dragon': WhiteDragonSvg,
  'lion castle': LionCastleSvg,
  'tiger temple': TigerTempleSvg,
  'military alliance': MilitaryAllianceSvg,
};

// ─── GiftCard ─────────────────────────────────────────────────────────────────
type GiftCardProps = {
  item: LiveGiftItem;
  isSelected: boolean;
  isSendableSelected: boolean;
  cardSize: number;
  onPress: (id: string) => void;
};

const GiftCard = memo(({ item, isSelected, isSendableSelected, cardSize, onPress }: GiftCardProps) => {
  const Icon = GIFT_ICON_MAP[item.id] ?? AppleSvg;
  return (
    <TouchableOpacity
      onPress={() => onPress(item.id)}
      activeOpacity={0.75}
      className={`rounded-lg items-center justify-center py-2 px-1 border overflow-hidden ${
        isSelected
          ? isSendableSelected
            ? 'bg-[#0B2A0E] border-[#0FA83B]'
            : 'bg-[#2A0A0A] border-[#6B1212]'
          : 'bg-[#1A1A1A] border-transparent'
      }`}
      style={{ width: cardSize, height: cardSize }}
    >
      <Icon width={44} height={44} style={{ marginBottom: 4 }} />
      <Text className="text-white text-[10px] text-center mb-[3px]" numberOfLines={1}>
        {item.name}
      </Text>
      <View className="flex-row items-center gap-[3px]">
        <CowriesSvg width={12} height={12} />
        <Text className="text-[#CCCCCC] text-[10px]">{item.price.toLocaleString()}</Text>
      </View>
    </TouchableOpacity>
  );
});

// ─── Props ────────────────────────────────────────────────────────────────────
type GiftModalProps = {
  visible: boolean;
  onClose: () => void;
  balance?: number;
  onSend?: (gift: LiveGiftItem) => void;
  onRecharge?: (pkg: { cowries: number; price: string }) => void;
};

// ─── GiftModal ────────────────────────────────────────────────────────────────
export const GiftModal = ({
  visible,
  onClose,
  balance = 0,
  onSend,
  onRecharge,
}: GiftModalProps) => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rechargeVisible, setRechargeVisible] = useState(false);
  const [pendingRecharge, setPendingRecharge] = useState(false);

  const selectedGift = useMemo(
    () => LIVE_GIFT_ITEMS.find(g => g.id === selectedId) ?? null,
    [selectedId],
  );

  const isInsufficient = selectedGift !== null && selectedGift.price > balance;
  const canSend = !!selectedGift && !isInsufficient;

  const cardSize = useMemo(
    () => Math.floor((screenWidth - CARD_GAP * (NUM_COLUMNS + 1)) / NUM_COLUMNS),
    [screenWidth],
  );
  const modalHeight = useMemo(
    () => Math.max(360, Math.min(screenHeight * 0.52, 560)),
    [screenHeight]
  );

  const handleSend = useCallback(() => {
    if (!canSend) return;
    onSend?.(selectedGift!);
    setSelectedId(null);
    onClose();
  }, [canSend, selectedGift, onSend, onClose]);

  const handleClose = useCallback(() => {
    setSelectedId(null);
    onClose();
  }, [onClose]);

  const handleOpenRecharge = useCallback(() => {
    setPendingRecharge(true);
    onClose();
  }, [onClose]);

  const handleGiftModalHide = useCallback(() => {
    if (pendingRecharge) {
      setPendingRecharge(false);
      setRechargeVisible(true);
    }
  }, [pendingRecharge]);

  const renderItem = useCallback(
    ({ item }: { item: LiveGiftItem }) => (
      <GiftCard
        item={item}
        isSelected={item.id === selectedId}
        isSendableSelected={item.id === selectedId && item.price <= balance}
        cardSize={cardSize}
        onPress={setSelectedId}
      />
    ),
    [selectedId, balance, cardSize],
  );

  return (
    <>
      <Modal
        isVisible={visible}
        onBackdropPress={handleClose}
        onBackButtonPress={handleClose}
        swipeDirection="down"
        onSwipeComplete={handleClose}
        onModalHide={handleGiftModalHide}
        style={{ justifyContent: 'flex-end', margin: 0 }}
        backdropOpacity={0.6}
        propagateSwipe
      >
        <View className="bg-black rounded-t-2xl pb-8" style={{ height: modalHeight }}>
          <View className="w-9 h-1 bg-[#444444] rounded-full self-center mt-2.5 mb-1" />

          {isInsufficient && (
            <View className="flex-row items-center self-center bg-[#2A2A2A] rounded-[20px] px-4 py-1.5 mt-3">
              <Ionicons name="time-outline" size={16} color="#fff" style={{ marginRight: 6 }} />
              <Text className="text-white text-[13px] font-medium">Insufficient Cowries</Text>
            </View>
          )}

          <Text className="text-white text-[17px] font-bold text-center py-3">Gifts</Text>

          <FlatList
            data={LIVE_GIFT_ITEMS as LiveGiftItem[]}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            numColumns={NUM_COLUMNS}
            showsVerticalScrollIndicator={false}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: CARD_GAP, paddingBottom: 8 }}
            columnWrapperStyle={{ gap: CARD_GAP, marginBottom: CARD_GAP }}
          />

          <View className="px-4 pt-2">
            <View className="flex-row items-center mb-3">
              <Text className="text-[#FFA500] text-[13px] font-semibold">Balance: </Text>
              <Text className="text-white text-[13px] flex-1">{balance} Cowries</Text>
              <TouchableOpacity
                onPress={handleOpenRecharge}
                activeOpacity={0.8}
                className="flex-row items-center bg-[#2A2A2A] rounded-lg px-2.5 py-1.5 gap-1"
              >
                <MaterialIcons name="account-balance-wallet" size={14} color="#fff" />
                <Text className="text-white text-xs font-medium">Recharge</Text>
                <MaterialIcons name="chevron-right" size={16} color="#fff" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleSend}
              activeOpacity={0.85}
              disabled={!canSend}
              className={`rounded-full py-3.5 items-center justify-center ${
                canSend ? 'bg-[#008A00]' : 'bg-[#3A3A3A] opacity-50'
              }`}
            >
              <Text className="text-white text-base font-semibold">Send</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <RechargeModal
        visible={rechargeVisible}
        balance={balance}
        onClose={() => setRechargeVisible(false)}
        onRecharge={onRecharge}
      />
    </>
  );
};
