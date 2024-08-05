import React from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import Octicons from 'react-native-vector-icons/Octicons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Icons from '../../../components/Icons';

const StatusBarItem = ({
  status,
  title,
  subText,
  onPress,
  subTextColor,
  crossIcon,
  lock,
  lockTitle,
  spacing,
  opacity,
}) => {
  return (
    <>
      {!lock ? (
        <Pressable
          className={`bg-gray-200 justify-between flex-row h-20 items-center px-5 mb-2 ${
            spacing ? `mt-[${spacing}px]` : 'my-2'
          } rounded-xl`}
          onPress={onPress}>
          {subText ? (
            <View className="flex-row items-center gap-[18px]">
              <Text>{title}</Text>
              <Text
                className={`text-[15px] ${
                  subTextColor ? `text-[${subTextColor}]` : 'text-[#FF0000]'
                }`}>
                {subText}
              </Text>
            </View>
          ) : (
            <Text>{title}</Text>
          )}
          {status === 'completed' ? (
            <Octicons name="check-circle-fill" color="#01d34f" size={24} />
          ) : status === 'pending' ? (
            <Text className="italic text-[#fe822f]">Pending</Text>
          ) : crossIcon ? (
            <Image source={require('../../../../assets/images/cross-bg.png')} />
          ) : (
            <View className={`${opacity && 'opacity-[0.5]'}`}>
              <AntDesign name="rightcircle" color="#4a4a4a" size={24} />
            </View>
          )}
        </Pressable>
      ) : (
        <Pressable
          className="bg-gray-200 justify-between flex-row h-20 items-center px-5 my-2 rounded-xl opacity-[0.5]"
          onPress={onPress}>
          <Image source={require('../../../../assets/images/another-lock.png')} className="ml-4" />
          <Text className="font-Bold text-[#4A4A4A] text-[39.07px] opacity-[0.3]">{`${lockTitle}%`}</Text>
          <AntDesign name="rightcircle" color="#4a4a4a" size={24} />
        </Pressable>
      )}
    </>
  );
};

export default StatusBarItem;
