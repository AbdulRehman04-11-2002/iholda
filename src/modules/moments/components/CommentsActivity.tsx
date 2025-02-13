import { View, Text, TouchableOpacity, Image } from 'react-native';
import React, { useState } from 'react';
import { getImageLink } from '../helpers/imageHelpers';
import WhiteHeart from '../../../../assets/svg/WhiteHeart.svg';
import { userSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';

const CommentsActivity = ({ item }: any) => {
  const { user } = useSelector(userSelector);

  return (
    <View className="py-2">
      <View className="flex-row gap-2 items-center">
        <View className="w-8 h-8 items-center justify-center">
          {item.type === 'like' ? <WhiteHeart /> : <></>}
        </View>
        <View className="justify-center pl-1">
          <View className={`flex-row items-center`}>
            <Text
              className={`text-[16px] ${
                item?.user._id === user?._id ? 'text-green-500' : 'text-white'
              } `}>
              {item?.user._id === user?._id ? 'You' : item?.user.userName}
              {'  '}
              <Text className="text-gray-400 text-[12px]">Liked the live</Text>
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default CommentsActivity;
