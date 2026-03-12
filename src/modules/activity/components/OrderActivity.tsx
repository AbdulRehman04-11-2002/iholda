import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { ReferralGiftIcon } from '../../../../assets/referralGift';
import WishlistOrderNotification from '../../../../assets/svg/WishlistOrderNotification.svg';

type OrderActivityVariant = 'gift' | 'wish' | 'regular' | 'join2save';

type Props = {
  title: string;
  subTitle: string;
  time: string;
  variant: OrderActivityVariant;
  onPress: () => void;
};

const GiftOrderIcon = () => (
  <View className="h-12 w-12 items-center justify-center rounded-full bg-[#333333]">
    <ReferralGiftIcon widthAndHeight={20} />
  </View>
);

const Join2SaveIcon = () => (
  <View className="h-14 w-14 items-center justify-center rounded-full bg-[#9C27B0]">
    <Text className="text-[20px] font-bold text-white">J</Text>
  </View>
);

const RegularOrderIcon = () => (
  <View className="h-14 w-14 items-center justify-center rounded-full bg-[#30C04F]">
    <Text className="text-[20px] font-bold text-white">D</Text>
  </View>
);

const renderOrderIcon = (variant: OrderActivityVariant) => {
  switch (variant) {
    case 'gift':
      return <GiftOrderIcon />;
    case 'wish':
      return <WishlistOrderNotification />;
    case 'join2save':
      return <Join2SaveIcon />;
    default:
      return <RegularOrderIcon />;
  }
};

const OrderActivity = ({ title, subTitle, time, variant, onPress }: Props) => {
  const subtitleTextClassName = variant === 'regular' ? 'text-[14px]' : 'text-[12px]';

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="flex-row items-center py-2 my-2"
    >
      <View className="mr-4">{renderOrderIcon(variant)}</View>

      <View className="flex-1 min-w-0">
        <Text
          className="text-[#5d5d5d] text-[20px] font-semibold"
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {title}
        </Text>
        <Text
          className={`mt-1 text-[#5D5D5D] ${subtitleTextClassName}`}
          numberOfLines={variant === 'regular' ? 1 : 2}
          ellipsizeMode="tail"
        >
          {subTitle}
          <Text className="text-[#FD5A5A]"> {time}</Text>
        </Text>
      </View>

      <View className="ml-3 shrink-0">
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.85}
          className="bg-[#30C04F] px-6 py-2 rounded"
        >
          <Text className="text-white">View</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export default OrderActivity;
