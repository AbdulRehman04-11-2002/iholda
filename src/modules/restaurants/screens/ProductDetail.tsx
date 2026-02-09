import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import React, { useState } from 'react';
import Icons from '../../../components/Icons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Feather from 'react-native-vector-icons/Feather';
import { Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const ProductDetail = ({ navigation, restaurantData }: any) => {
  const [count, setCount] = useState(2);
  console.log('🚀 ~ ProductDetail ~ count:', count);

  const AddCount = () => {
    setCount(count + 1);
  };
  const RemoveCount = () => {
    if (count >= 1) {
      setCount(count - 1);
    }
  };
  return (
    <ScrollView contentContainerStyle={{ backgroundColor: '#FFF' }}>
      <LinearGradient colors={['#d0cfd5', '#d0cfd5']} className="h-[453px]">
        <View className="flex-row items-center justify-between p-[15px] z-10">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icons.CrossIcon color="#667085" />
          </TouchableOpacity>
          <SimpleLineIcons name="lock" size={20} color="#000" />
        </View>
        <Image source={require('../../../../assets/images/detail-food.png')} className="absolute" />
        <View className="absolute right-[19px] bottom-[11px] gap-[19.4px]">
          <TouchableOpacity>
            <Icons.ShareIcon color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Icons.HeartIcon color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
      <View className="pt-[17px] px-[16px]">
        <View className="flex-row justify-between">
          <Text className="font-Regular text-[23px] w-[70%] text-[#222222]">
            Stewed beef curry with spinach
          </Text>
          <Text className="font-bold text-[20px] text-[#20C04F]">1300NGN</Text>
        </View>
        <View className="flex-row-reverse items-center">
          <View className="flex-row items-center gap-[12.47px]">
            <TouchableOpacity onPress={RemoveCount}>
              <AntDesign name="minuscircleo" color={'#BABABA'} size={20} />
            </TouchableOpacity>
            <Text className="font-Regular text-[17.27px] text-[#1D1D1D]">{count}</Text>
            <TouchableOpacity onPress={AddCount}>
              <Feather name="plus-circle" size={20} />
            </TouchableOpacity>
          </View>
        </View>
        <View className="flex-row">
          <TouchableOpacity className="py-[4px] px-[10px] rounded-[13px] bg-[#F6F6F6]">
            <Text className="text-black text-[14px] font-Regular">Description</Text>
          </TouchableOpacity>
        </View>
        <Text className="text-[#222222] text-[15.17px] font-Regular pt-[5px]">
          Culinary spice of dried fruit from SriLanka. It is obtained from the inner bark of several
          tree species
        </Text>
        <View className="py-[25px] flex-row justify-between items-center">
          <TouchableOpacity className="py-[4px] px-[10px] rounded-[13px] bg-[#F6F6F6]">
            <Text className="text-black text-[14px] font-Regular">Reviews</Text>
          </TouchableOpacity>
          <View className="flex-row items-center">
            <Text className="font-Medium text-[15px] text-black">4.0</Text>
            <AntDesign name="star" size={20} color={'#FFC24B'} />
            <Text className="font-light text-[15px] text-black">(6)</Text>
          </View>
        </View>
        <View className="flex-row justify-between items-center">
          <View className="">
            <TouchableOpacity className="py-[4px] mb-[11px] w-[60%] justify-center items-center px-[10px] rounded-[13px] bg-[#F6F6F6]">
              <Text className="text-black text-[14px] font-Regular">About the seller</Text>
            </TouchableOpacity>
            <View className="flex-row items-center gap-[11px]">
              <View className="w-[64px] h-[64px] bg-[#e4e4e4] rounded-full justify-center items-center">
                <Image source={require('../../../../assets/images/shirt.png')} />
              </View>
              <View className="">
                <Text className="text-black font-bold text-[14px]">Cartpo seller name here</Text>
                <View className="flex-row items-center">
                  <Text className="font-Medium text-[15px] text-black">4.0</Text>
                  <AntDesign name="star" size={20} color={'#FFC24B'} />
                  <Text className="font-light text-[15px] text-black">(6)</Text>
                </View>
              </View>
            </View>
          </View>
          <TouchableOpacity className="flex-row items-center">
            <Text className="text-black font-Regular text-[14px]">View more</Text>
            <SimpleLineIcons size={12} name="arrow-right" />
          </TouchableOpacity>
        </View>
      </View>
      <View className="mt-[12px]">
        <View className="w-full h-[1px] bg-gray-300" />
      </View>
      <View className="mt-[20px] items-center">
        <Text className="text-[#000000] text-[13.64px] font-bold">Rate this item</Text>
        <TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('AddReview', { restaurantId: restaurantData?._id })}
            className="flex-row gap-[4.65px] pt-[4px]"
          >
            {[1, 2, 3, 4, 5].map(item => {
              return <AntDesign name="staro" size={30} />;
            })}
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
      <View className="pt-[90px]">
        <View className="py-[29px] px-[12px] flex-row justify-center gap-[12px]">
          <TouchableOpacity className="bg-[#EBEBEB] py-[12px] px-[60px] rounded-full">
            <Text className="font-medium text-[12px] text-black">Add to Cart</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-[#000000] py-[12px] px-[60px] rounded-full"
            onPress={() => navigation.navigate('CheckoutScreen')}
          >
            <Text className="font-medium text-[12px] text-white">Order now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default ProductDetail;
