import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CustomProfileAvatar from '../../../../components/CustomProfileAvatar';

type Props = {
  item: any;
  onPress: () => void;
};

const getCreator = (item: any) => item?.creator || item?.createdBy || {};

const getCreatorName = (item: any) => {
  const creator = getCreator(item);
  if (creator?.userName) return creator.userName;
  const fullName = `${creator?.firstName || ''} ${creator?.lastName || ''}`.trim();
  return fullName || 'Unknown';
};

export default function SearchLivestream({ item, onPress }: Props) {
  const creator = getCreator(item);
  const streamType = String(item?.streamType || 'casual').toLowerCase();
  const streamTypeLabel = streamType === 'sell' ? 'Sell Live' : 'Casual Live';
  const likeCount = Number(item?.likeCount ?? 0);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className="w-[49%] mb-4 rounded-lg overflow-hidden bg-[#1f1f1f]"
    >
      <View className="h-64 relative">
        <CustomProfileAvatar
          photo={creator?.photo}
          userName={getCreatorName(item)}
          size={256}
          redirectToProfile={false}
          extraStyles={{ width: '100%', height: '100%', borderRadius: 0 }}
        />

        <View
          className="absolute inset-0"
          style={{ backgroundColor: 'rgba(0,0,0,0.35)' }}
          pointerEvents="none"
        />

        <View className="absolute top-2 left-2 rounded-full px-2 py-1 bg-black/60 flex-row items-center">
          <View className="h-2 w-2 rounded-full bg-[#F13F59] mr-1.5" />
          <Text className="text-[10px] text-white font-semibold">LIVE</Text>
        </View>

        <View className="absolute top-2 right-2 rounded-full px-2 py-1 bg-black/60">
          <Text className="text-[10px] text-white font-semibold">{streamTypeLabel}</Text>
        </View>

        <View className="absolute flex-row justify-between left-0 right-0 bottom-0 px-3 pb-3">
          <Text className="text-white text-[14px] font-semibold" numberOfLines={1}>
            @{getCreatorName(item)}
          </Text>
          <View className="flex-row items-center mr-4">
            <Ionicons name="heart-outline" size={14} color="#fff" />
            <Text className="text-white text-[12px] ml-1">{likeCount}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
