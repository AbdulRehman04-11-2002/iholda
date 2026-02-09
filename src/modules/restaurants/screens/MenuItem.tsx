import React, { useState } from 'react';
import { View, StyleSheet, Text, Image, TouchableOpacity } from 'react-native';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import Antdesign from 'react-native-vector-icons/AntDesign';
import { useDispatch, useSelector } from 'react-redux';
import { setRestaurantCardItems } from '../../../store/restaurant/retaurantDatailSlice';

interface OwnProps {
  item: any;
}
const MenuItem = ({ item }: OwnProps) => {
  const dispatch = useDispatch();

  const addItem = (item: any) => {
    const price = item?.variants?.[0]?.price ?? item?.price ?? 0;
    dispatch(
      setRestaurantCardItems({
        ...item,
        price,
      })
    );
  };

  const stringTransform = (str: string) => {
    let validStr = str.slice(0, 20);
    if (str.length > 20) {
      validStr += '...';
    }
    return validStr;
  };
  const imageUri =
    item?.variants?.[0]?.image?.[0] ||
    (item?.photos?.[0]?.mediaId ? getImageLink(item.photos[0].mediaId) : undefined) ||
    'https://i.ibb.co/TRtHRG3/Untitled.png';
  const price = item?.variants?.[0]?.price ?? item?.price ?? 0;

  return (
    <View
      style={{
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
        marginBottom: 20,
        elevation: 2,
      }}
      className="rounded-[11px] bg-white p-[3.55px]"
    >
      <Image
        style={{ height: 158, width: 177, borderTopRightRadius: 11, borderTopLeftRadius: 11 }}
        resizeMode="cover"
        source={{ uri: imageUri }}
      />
      <View className="pt-[11.18px] px-[9.3px] pb-[18.41px]">
        <View className="py-[6.7px] flex-row  justify-between items-center">
          <View className="gap-[6.48px]">
            <Text className="text-[12px] text-[#818181]">{stringTransform(item?.name)}</Text>
            <Text className="text-[12px] font-bold text-[#222222]">{`${price}NGN`}</Text>
          </View>
          <TouchableOpacity onPress={() => addItem(item)}>
            <Antdesign name="pluscircle" color={'#222222'} size={33} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({});

export default MenuItem;
