import React from 'react';
import { FlatList, Image, Modal, Text, TouchableOpacity, View, Dimensions } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';

type Props = {
  visible: boolean;
  setIsVisible: any;
  foodData: any;
};

const FoodProductModal = ({ visible, setIsVisible, foodData }: Props) => {
  console.log('🚀 ~ FoodProductModal ~ foodData:', foodData);
  const data = [1, 2, 3, 4]; // Example data
  const foodDataItem = [
    {
      id: '1',
      image: require('../../../../assets/images/food-icon.png'),
      name: 'Item name here',
      price: '1500cfa',
    },
    {
      id: '2',
      image: require('../../../../assets/images/food-icon.png'),
      name: 'Item name here',
      price: '1500cfa',
    },
    {
      id: '3',
      image: require('../../../../assets/images/food-icon.png'),
      name: 'Item name here',
      price: '1500cfa',
    },
    {
      id: '4',
      image: require('../../../../assets/images/food-icon.png'),
      name: 'Item name here',
      price: '1500cfa',
    },
    {
      id: '5',
      image: require('../../../../assets/images/food-icon.png'),
      name: 'Item name here',
      price: '1500cfa',
    },
    {
      id: '6',
      image: require('../../../../assets/images/food-icon.png'),
      name: 'Item name here',
      price: '1500cfa',
    },
    {
      id: '7',
      image: require('../../../../assets/images/food-icon.png'),
      name: 'Item name here',
      price: '1500cfa',
    },
    {
      id: '8',
      image: require('../../../../assets/images/food-icon.png'),
      name: 'Item name here',
      price: '1500cfa',
    },
    {
      id: '9',
      image: require('../../../../assets/images/food-icon.png'),
      name: 'Item name here',
      price: '1500cfa',
    },
    {
      id: '10',
      image: require('../../../../assets/images/food-icon.png'),
      name: 'Item name here',
      price: '1500cfa',
    },
  ];
  const screenWidth = Dimensions.get('window').width;

  return (
    <Modal visible={visible} onRequestClose={setIsVisible} transparent>
      <View className="flex-1 justify-end items-center pb-[78px] bg-[#00000080] ">
        <Animated.View className="w-full" entering={SlideInDown}>
          <FlatList
            data={foodDataItem}
            keyExtractor={(item, index) => item?.id.toString()}
            horizontal
            showsHorizontalScrollIndicator={false}
            renderItem={({ item, index }) => {
              return (
                <View
                  style={{ width: screenWidth - 40 }}
                  className={`p-[20px] bg-white rounded-[18.75px] mx-[10px] border-[#056ffb] border-2`}>
                  <View className="flex-row items-center justify-between">
                    <Image
                      source={item?.image}
                      className="w-20 h-20 rounded-xl border border-[#c4c2c2]"
                    />
                    <View className="pl-2 justify-center gap-[5.75px]">
                      <Text className="border-[#c4c2c2] text-[10.31px] w-28">
                        Product name:{' '}
                        <Text className="text-black text-xs">Ground Beef Bolognese</Text>
                      </Text>
                      <Text className="border-[#c4c2c2] text-[10.31px]">
                        Category: <Text className="text-black text-xs">Live cook</Text>
                      </Text>
                      <Text className="border-[#c4c2c2] text-[10.31px]">
                        Size: <Text className="text-black text-xs">Medium</Text>
                      </Text>
                      <Text className="border-[#c4c2c2] text-[10.31px]">
                        Delivery to: <Text className="text-black text-xs">None</Text>
                      </Text>
                    </View>
                    <View className="h-[48px] w-[48px] rounded-[24px] bg-[#FF0000] justify-center items-center">
                      <Text className="text-white text-[13.41px] font-bold leading-[24.5]">{`#00${
                        index + 1
                      }`}</Text>
                    </View>
                  </View>
                  <View className="mt-[22.84px] flex-row justify-between">
                    <View className="w-[47%] p-[15.33px] rounded-[4.64px] border border-[#c4c2c2] items-center">
                      <Text className="text-black font-semibold text-[10.31px]">Stock</Text>
                      <View className="px-[23px] mt-[15.32px] py-[11px] w-full border border-[#c4c2c2] rounded-[6.5px] items-center">
                        <Text className="text-[11.49px] text-[#6E6E6E]">1/13 Left</Text>
                      </View>
                    </View>
                    <View className="w-[47%] p-[15.33px] rounded-[4.64px] border border-[#c4c2c2] items-center">
                      <Text className="text-black font-semibold text-[10.31px]">Price</Text>
                      <View className="px-[23px] mt-[15.32px] py-[11px] w-full border border-[#c4c2c2] rounded-[6.5px] items-center">
                        <Text className="text-[11.49px] text-[#6E6E6E]">500NGN</Text>
                      </View>
                    </View>
                  </View>
                  <View className="flex-row justify-center items-center pt-[44px] gap-[23px]">
                    <TouchableOpacity
                      onPress={() => setIsVisible(false)}
                      className="px-[35px] py-[15px] justify-center items-center rounded-[36.45px] bg-[#707070]">
                      <Text className="text-[12.99px] leading-[29.9] font-medium text-white tracking-[0.65px]">
                        Remove item
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="px-[50px] py-[15px] justify-center items-center rounded-[36.45px] bg-[#30C04F]">
                      <Text className="text-[12.99px] leading-[29.9] font-medium text-white tracking-[0.65px]">
                        Display
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
          />
        </Animated.View>
      </View>
    </Modal>
  );
};
export default FoodProductModal;
