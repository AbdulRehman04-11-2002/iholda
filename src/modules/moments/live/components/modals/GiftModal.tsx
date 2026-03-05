import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, FlatList, useWindowDimensions } from 'react-native';
import Modal from 'react-native-modal';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AppleSvg from '../../../../../../assets/svg/Apple.svg';
import GrapesSvg from '../../../../../../assets/svg/Grapes.svg';
import KiwiSvg from '../../../../../../assets/svg/Kiwi.svg';
import StrawberrySvg from '../../../../../../assets/svg/Strawberry.svg';
import CowriesSvg from '../../../../../../assets/svg/Cowries.svg';
import type { SvgProps } from 'react-native-svg';
import { RechargeModal } from './RechargeModal';

type GiftSvgComponent = React.FC<SvgProps>;

// ---------------------------------------------------------------------------
// Static gift catalogue – replace with real API data when ready
// ---------------------------------------------------------------------------
const GIFT_ITEMS: ReadonlyArray<{
  id: string;
  name: string;
  price: number;
  Icon: GiftSvgComponent;
}> = [
  { id: 'apple',      name: 'Apple',      price: 1,  Icon: AppleSvg      },
  { id: 'kiwi',       name: 'Kiwi',       price: 5,  Icon: KiwiSvg       },
  { id: 'grapes',     name: 'Grapes',     price: 7,  Icon: GrapesSvg     },
  { id: 'strawberry', name: 'Strawberry', price: 10, Icon: StrawberrySvg },
] as const;

type GiftItem = (typeof GIFT_ITEMS)[number];


// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type GiftModalProps = {
  visible: boolean;
  onClose: () => void;
  /** Viewer's cowrie balance */
  balance?: number;
  /** Triggered on successful send */
  onSend?: (gift: GiftItem) => void;
  /** Triggered when viewer confirms a recharge package */
  onRecharge?: (pkg: { cowries: number; price: string }) => void;
};

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const NUM_COLUMNS = 4;
const CARD_GAP = 6;

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------
type GiftCardProps = {
  item: GiftItem;
  isSelected: boolean;
  cardSize: number;
  onPress: (id: string) => void;
};

const GiftCard = ({ item, isSelected, cardSize, onPress }: GiftCardProps) => {
  const { Icon } = item;
  return (
    <TouchableOpacity
      onPress={() => onPress(item.id)}
      activeOpacity={0.75}
      className={`rounded-lg items-center justify-center py-2 px-1 border overflow-hidden ${
        isSelected ? 'bg-[#2A0A0A] border-[#6B1212]' : 'bg-[#1A1A1A] border-transparent'
      }`}
      style={{ width: cardSize, height: cardSize }}
    >
      <Icon width={44} height={44} style={{ marginBottom: 4 }} />
      <Text className="text-white text-[10px] text-center mb-[3px]" numberOfLines={1}>
        {item.name}
      </Text>
      <View className="flex-row items-center gap-[3px]">
        <CowriesSvg width={12} height={12} />
        <Text className="text-[#CCCCCC] text-[10px]">{item.price}</Text>
      </View>
    </TouchableOpacity>
  );
};

// ---------------------------------------------------------------------------
// Main modal
// ---------------------------------------------------------------------------
export const GiftModal = ({
  visible,
  onClose,
  balance = 0,
  onSend,
  onRecharge,
}: GiftModalProps) => {
  const { width: screenWidth } = useWindowDimensions();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [rechargeVisible, setRechargeVisible] = useState(false);
  // Flag so onModalHide knows to open recharge instead of just cleaning up
  const [pendingRecharge, setPendingRecharge] = useState(false);

  const selectedGift = useMemo(
    () => GIFT_ITEMS.find(g => g.id === selectedId) ?? null,
    [selectedId]
  );

  const isInsufficient = selectedGift !== null && selectedGift.price > balance;
  const canSend = !!selectedGift && !isInsufficient;

  const cardSize = useMemo(
    () => Math.floor((screenWidth - CARD_GAP * (NUM_COLUMNS + 1)) / NUM_COLUMNS),
    [screenWidth]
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
    onClose(); // hide gift modal first; recharge opens in onModalHide
  }, [onClose]);

  const handleGiftModalHide = useCallback(() => {
    if (pendingRecharge) {
      setPendingRecharge(false);
      setRechargeVisible(true);
    }
  }, [pendingRecharge]);

  const renderItem = useCallback(
    ({ item }: { item: GiftItem }) => (
      <GiftCard
        item={item}
        isSelected={item.id === selectedId}
        cardSize={cardSize}
        onPress={setSelectedId}
      />
    ),
    [selectedId, cardSize]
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
      <View className="bg-black rounded-t-2xl pb-8 max-h-[80%]">

        {/* Drag handle */}
        <View className="w-9 h-1 bg-[#444444] rounded-full self-center mt-2.5 mb-1" />

        {/* Insufficient Cowries banner */}
        {isInsufficient && (
          <View className="flex-row items-center self-center bg-[#2A2A2A] rounded-[20px] px-4 py-1.5 mt-3">
            <Ionicons name="time-outline" size={16} color="#fff" style={{ marginRight: 6 }} />
            <Text className="text-white text-[13px] font-medium">Insufficient Cowries</Text>
          </View>
        )}

        {/* Title */}
        <Text className="text-white text-[17px] font-bold text-center py-3">Gifts</Text>

        {/* Gift grid */}
        <FlatList
          data={GIFT_ITEMS as unknown as GiftItem[]}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          numColumns={NUM_COLUMNS}
          showsVerticalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ paddingHorizontal: CARD_GAP, paddingBottom: 8 }}
          columnWrapperStyle={{ gap: CARD_GAP, marginBottom: CARD_GAP }}
        />

        {/* Footer */}
        <View className="px-4 pt-2">
          {/* Balance row */}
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

          {/* Send button */}
          <TouchableOpacity
            onPress={handleSend}
            activeOpacity={0.85}
            disabled={!canSend}
            className={`bg-[#3A3A3A] rounded-full py-3.5 items-center justify-center ${!canSend ? 'opacity-50' : ''}`}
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
