import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import React from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import { Image } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Feather from 'react-native-vector-icons/Feather';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import Icons from '../../../components/Icons';
import { useDispatch, useSelector } from 'react-redux';
import {
  adjustItemQuantity,
  removeRestaurantCardItems,
} from '../../../store/restaurant/retaurantDatailSlice';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const listData = [
  {
    id: '1',
    title: 'Delivery',
    subTitle: 'To me',
    route: '',
  },
  {
    id: '2',
    title: 'Delivery address',
    subTitle: 'Add address',
    route: '',
  },
  {
    id: '3',
    title: 'Payment method',
    subTitle: 'Add',
    route: '',
  },
  {
    id: '4',
    title: 'Discount code',
    subTitle: 'Add',
    route: 'Discount',
  },
];
const MyCart = ({ navigation }: any) => {
  const { cardItems, totalCardItemPrice, itemQuantities } = useSelector(
    (state: any) => state.retaurantDatail
  );
  const dispatch = useDispatch();

  const handleIncrease = (item: any) => {
    dispatch(adjustItemQuantity({ id: item._id, quantity: (itemQuantities[item._id] || 0) + 1 }));
  };

  const handleDecrease = (item: any) => {
    const currentQuantity = itemQuantities[item._id] || 0;
    if (currentQuantity > 1) {
      dispatch(adjustItemQuantity({ id: item._id, quantity: currentQuantity - 1 }));
    }
  };

  const removeItem = (item: any) => {
    dispatch(removeRestaurantCardItems(item?._id));
  };
  console.log(cardItems,'cardItems');
  return (
    <ScrollView contentContainerStyle={{ flex: 1 }}>
      <View className="bg-white py-[18px] px-[10.5px]" style={styles.shadowBox}>
        <CustomHeader
          showBackIcon
          customIcon={
            <MaterialIcons
              name="arrow-back-ios"
              color="#000"
              size={24}
              onPress={() => navigation.goBack()}
            />
          }
          showBackText="Back"
          centerComponent={
            <Text className="font-semibold text-[16px] leading-[22] text-black">Cart</Text>
          }
        />
      </View>
      <View className="pt-[30px] px-[20px] h-[227px]">
        <ScrollView showsVerticalScrollIndicator={false}>
          {cardItems?.map((item: any) => {
            const imageUri =
              item?.variants?.[0]?.image?.[0] ||
              (item?.photos?.[0]?.mediaId ? getImageLink(item.photos[0].mediaId) : undefined) ||
              'https://i.ibb.co/TRtHRG3/Untitled.png';
            const price = item?.variants?.[0]?.price ?? item?.price ?? 0;
            return (
              <View className="bg-[#FCFCFC] mb-[20px] flex-row justify-between rounded-[8px] py-[12px] px-[12px]">
                <View className="flex-row">
                  <View className="bg-gray-300 h-[89px] overflow-hidden w-[104px] rounded-[12px] justify-center items-center">
                    <Image
                      source={{ uri: imageUri }}
                      className="w-full h-full"
                      resizeMode="cover"
                    />
                  </View>
                  <View className="justify-between pl-[12px] w-[148px]">
                    <Text className="font-Regular text-[14px] text-[#2E2E2E]">{item?.name}</Text>
                    <Text className="font-bold text-[18.11px] text-[#2E2E2E]">{`${price}NGN`}</Text>
                  </View>
                </View>
                <View className="justify-between items-center">
                  <TouchableOpacity
                    onPress={() => removeItem(item)}
                    className="bg-[#E04444] rounded-full justify-center items-center w-8 h-8">
                    <Icons.CrossIcon color={'#fff'} />
                  </TouchableOpacity>
                  <View className="flex-row items-center gap-[12.47px]">
                    <TouchableOpacity onPress={() => handleDecrease(item)}>
                      <AntDesign name="minuscircleo" color={'#BABABA'} size={20} />
                    </TouchableOpacity>
                    <Text className="font-Regular text-[17.27px] text-[#1D1D1D]">
                      {itemQuantities[item._id] || 0}
                    </Text>
                    <TouchableOpacity onPress={() => handleIncrease(item)}>
                      <Feather name="plus-circle" size={20} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
      <View className="px-[7px] mt-[52px]">
        {listData.map(item => {
          return (
            <>
              <TouchableOpacity
                onPress={() => navigation.navigate(item?.route)}
                className="flex-row justify-between items-center py-[17px] px-[15px]">
                <Text className="font-Regular text-[14px] text-black">{item?.title}</Text>
                <View className="flex-row items-center gap-[10px]">
                  <Text className="font-Regular text-[14px] text-black">{item?.subTitle}</Text>
                  <SimpleLineIcons size={12} name="arrow-right" />
                </View>
              </TouchableOpacity>
              <View className="w-full h-[1px] bg-gray-300" />
            </>
          );
        })}
      </View>
      <View className="h-[253px] rounded-[23px] mt-7 bg-white">
        <View className="py-[40px] px-[32px]">
          <View className="gap-[16px]">
            <View className="flex-row justify-between items-center">
              <Text className="font-medium text-[11.22px] text-black opacity-[0.6]">
                Delivery fee :
              </Text>
              <Text className="font-light text-[14px] text-[#181C2E]">0.0NGN</Text>
            </View>
            <View className="flex-row justify-between items-center">
              <Text className="font-medium text-[11.22px] text-black opacity-[0.6]">
                {' '}
                Discount :
              </Text>
              <Text className="font-light text-[14px] text-[#181C2E]">0.0NGN</Text>
            </View>
            <View className="flex-row justify-between items-center">
              <Text className="font-bold text-[11.22px] text-black">Total :</Text>
              <Text className="font-bold text-[14px] text-[#181C2E]">{`${totalCardItemPrice}NGN`}</Text>
            </View>
          </View>
          <TouchableOpacity
            className="mt-[18px] bg-[#666666] py-[17px] rounded-full justify-center items-center"
            onPress={() => navigation.navigate('Feed')}>
            <Text className="text-white font-black text-[20px] leading-[24,8]">Pay</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default MyCart;

const styles = StyleSheet.create({
  shadowBox: {
    backgroundColor: 'white',
    elevation: 5, // Adjust the elevation value for desired shadow effect
  },
});
