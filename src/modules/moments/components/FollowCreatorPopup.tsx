import React from 'react';
import { View, Text, Image, TouchableOpacity, Pressable } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';

interface FollowCreatorPopupProps {
  visible: boolean;
  hostName?: string;
  hostPhoto?: string;
  onFollow: () => void;
  onClose: () => void;
}

const FollowCreatorPopup = ({
  visible,
  hostName,
  hostPhoto,
  onFollow,
  onClose,
}: FollowCreatorPopupProps) => {
  if (!visible) return null;

  return (
    <View className="absolute bottom-[120px] left-[16px] right-[16px] z-50">
      <View className="bg-[#3B3B3B] rounded-[24px] px-[20px] py-[24px]">
        {/* Close button */}
        <TouchableOpacity
          onPress={onClose}
          className="absolute top-[16px] right-[16px] z-10"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <AntDesign name="closecircleo" size={22} color="#fff" />
        </TouchableOpacity>

        {/* Host info row */}
        <View className="flex-row items-center mb-[20px]">
          <Image
            source={hostPhoto ? { uri: hostPhoto } : undefined}
            className="w-[70px] h-[70px] rounded-full mr-[14px]"
            style={{ backgroundColor: '#555' }}
          />
          <View className="flex-1 pr-[24px]">
            <Text className="text-white text-[17px] font-medium mb-[4px]">
              {hostName || 'Host'}
            </Text>
            <Text className="text-white text-[12px] font-medium leading-[17px]">
              Follow the creator to get notified anytime they go live again
            </Text>
          </View>
        </View>

        {/* Follow button */}
        <TouchableOpacity
          onPress={onFollow}
          className="bg-[#30C04F] rounded-[22px] h-[38px] items-center justify-center self-center w-[242px]"
        >
          <Text className="text-white text-[13px] font-semibold">Follow</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default FollowCreatorPopup;
