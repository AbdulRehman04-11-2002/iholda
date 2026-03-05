import React, { useCallback, useState } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';

import CowriesSvg from '../../../../../../assets/svg/Cowries.svg';

type Package = { id: number; cowries: number; price: string };

const PACKAGES: Package[] = [
  { id: 1,  cowries: 20,  price: 'NGN 600'    },
  { id: 2,  cowries: 70,  price: 'NGN 2,100'  },
  { id: 3,  cowries: 120, price: 'NGN 3,600'  },
  { id: 4,  cowries: 180, price: 'NGN 5,400'  },
  { id: 5,  cowries: 250, price: 'NGN 7,500'  },
  { id: 6,  cowries: 380, price: 'NGN 11,400' },
  { id: 7,  cowries: 420, price: 'NGN 12,600' },
  { id: 8,  cowries: 500, price: 'NGN 15,000' },
  { id: 9,  cowries: 650, price: 'NGN 19,500' },
];

const NUM_COLS = 3;

type PackageCardProps = {
  item: Package;
  isSelected: boolean;
  onPress: (id: number) => void;
};

const PackageCard = ({ item, isSelected, onPress }: PackageCardProps) => (
  <TouchableOpacity
    onPress={() => onPress(item.id)}
    activeOpacity={0.75}
    className={`flex-1 items-center justify-center py-3 rounded-[6px] border mx-1 my-[6px] ${
      isSelected
        ? 'bg-[#262626] border-white'
        : 'bg-[#0D0D0D] border-[#303030]'
    }`}
  >
    <View className="flex-row items-center gap-[2px] mb-1">
      <CowriesSvg width={10} height={15} />
      <Text className="text-[#FFE600] text-[12px]">{item.cowries}</Text>
    </View>
    <Text className="text-white text-[11px] font-bold text-center">{item.price}</Text>
  </TouchableOpacity>
);

type Props = {
  visible: boolean;
  balance?: number;
  onClose: () => void;
  onRecharge?: (pkg: Package) => void;
};

export const RechargeModal = ({ visible, balance = 0, onClose, onRecharge }: Props) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const selected = PACKAGES.find(p => p.id === selectedId) ?? null;

  const handleRecharge = useCallback(() => {
    if (!selected) return;
    onRecharge?.(selected);
  }, [selected, onRecharge]);

  const handleClose = useCallback(() => {
    setSelectedId(null);
    onClose();
  }, [onClose]);

  const renderItem = useCallback(
    ({ item }: { item: Package }) => (
      <PackageCard item={item} isSelected={item.id === selectedId} onPress={setSelectedId} />
    ),
    [selectedId]
  );

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={handleClose}
      onBackButtonPress={handleClose}
      swipeDirection="down"
      onSwipeComplete={handleClose}
      style={{ justifyContent: 'flex-end', margin: 0 }}
      backdropOpacity={0.6}
      propagateSwipe
    >
      <View className="bg-black rounded-t-[10px] pb-8 px-6">
        {/* Drag handle */}
        <View className="w-9 h-1 bg-[#444444] rounded-full self-center mt-2.5 mb-4" />

        {/* Title */}
        <Text className="text-[#D9D9D9] text-[15px] font-medium text-center mb-6">Recharge</Text>

        {/* Package grid */}
        <FlatList
          data={PACKAGES}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          numColumns={NUM_COLS}
          scrollEnabled={false}
          style={{ marginHorizontal: -4 }}
        />

        {/* Balance */}
        <View className="flex-row gap-1 mt-4 mb-3">
          <Text className="text-[#FFAB5E] text-[14px]">Balance:</Text>
          <Text className="text-white text-[14px]">{balance} Cowries</Text>
        </View>

        {/* Recharge button */}
        <TouchableOpacity
          onPress={handleRecharge}
          activeOpacity={0.85}
          disabled={!selected}
          className={`bg-[#006E04] rounded-[41px] items-center justify-center py-[13px] ${!selected ? 'opacity-50' : ''}`}
        >
          <Text className="text-white text-[16px] font-bold capitalize">Recharge</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};
