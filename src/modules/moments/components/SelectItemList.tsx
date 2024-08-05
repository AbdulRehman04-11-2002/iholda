import { View, Text, Image, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';

const SelectItemList = ({ item, handlePress, clickNumber }: any) => {
  const [id, setID] = useState<any>();
  return (
    <View className="mb-[23.33px] w-[113.29px] bg-gray-50 rounded-[11.33px] p-[2.83px]">
      <Image
        source={item?.image}
        className="rounded-tl-[8px] rounded-tr-[8px] h-[78.45px] items-center"
      />
      <View className="pt-[7.55px] flex-row items-center justify-between">
        <View className="gap-[3.78px]">
          <Text className="font-Regular text-[9.44px] text-[#A3A3A3]">{item?.name}</Text>
          <Text className="font-medium text-[15.1px] text-[#000]">{item?.price}</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            handlePress(item.id, item);
            setID(item?.id);
          }}
          disabled={item.id === id}>
          <View
            className={`h-[22.39px] w-[22.39px] rounded-full border-4 border-black ${
              item?.id === id && 'bg-black justify-center items-center'
            }`}>
            <Text className={`${item?.id === id && 'text-white'} text-[11.75px] font-Regular`}>
              {clickNumber}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SelectItemList;
