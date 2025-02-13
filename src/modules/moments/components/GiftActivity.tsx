import { View, Text, TouchableOpacity, Image } from 'react-native';
import React, { useState } from 'react';
import { getImageLink } from '../helpers/imageHelpers';
import ApplewithBg from '../../../../assets/svg/ApplewithBg.svg';
import { userSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';

const GiftActivity = ({ item }: any) => {
  const { user } = useSelector(userSelector);

  return (
    <View className="py-2">
      <View className="flex-row gap-2 items-center">
        <View className="w-8 h-8 items-center justify-center">
          <ApplewithBg />
        </View>
        <View className="justify-center pl-1">
          <View className={`flex-row items-center`}>
            <Text
              className={`text-[16px] ${
                item?.user === user?.userName ? 'text-green-500' : 'text-white'
              } `}>
              {item?.user === user?.userName ? 'You' : item?.user}
              {'  '}
              <Text className="text-gray-400 text-[12px]">Sent apples</Text>
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default GiftActivity;
