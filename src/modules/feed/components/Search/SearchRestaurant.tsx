import React from 'react';
import { ImageBackground, Text, TouchableOpacity } from 'react-native';
import { getImageLink } from '../../../moments/helpers/imageHelpers';
import Antdesign from 'react-native-vector-icons/AntDesign';
import { View } from 'react-native';
import { text } from '../../../../theme/text';

export default function SearchRestaurant({
  onPress,
  index,
  mediaId,
  likeCount,
  name,
  averageRating,
  extraClass,
}: any) {
  return (
    <TouchableOpacity
      onPress={onPress}
      // className="flex-1 mx-2 mb-1 ml-4 bg-black w-full"
      className={`${index === 0 ? 'w-[100%]' : 'w-[49.8%]'} mt-2 pl-0 ${extraClass}`}>
      <ImageBackground
        source={{
          uri: getImageLink(mediaId),
        }}
        resizeMode="cover"
        className="overflow-hidden w-[100%] h-[240px] items-end justify-end">
        <View
          style={{
            marginRight: 30,
            marginBottom: 20,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
          }}>
          <Antdesign name="hearto" color={'#fff'} size={20} />
          <Text className={text({ type: 'r12', class: 'text-white' })}>
            {likeCount ? likeCount : 0}
          </Text>
        </View>
      </ImageBackground>
      <View className="flex-row justify-between mt-1 px-1">
        <Text className={text({ type: 'r13', class: 'font-bold' })}>{name}</Text>
        <View className="flex-row items-center gap-3">
          <Antdesign name="star" color={'#ffc859'} size={15} />

          <Text className={text({ type: 'r13', class: 'font-bold' })}>
            {Math.floor(averageRating)}.0
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
