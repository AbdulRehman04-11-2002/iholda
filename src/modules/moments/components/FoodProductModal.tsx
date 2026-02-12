import React from 'react';
import {
  FlatList,
  Image,
  Modal,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  Dimensions,
} from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import AntDesign from 'react-native-vector-icons/AntDesign';

const DEFAULT_IMAGE = 'https://i.ibb.co/TRtHRG3/Untitled.png';

type Props = {
  visible: boolean;
  setIsVisible: any;
  foodData: any;
  removeMenu: any;
  highlightMenu: any;
};

const FoodProductModal = ({
  visible,
  setIsVisible,
  foodData,
  removeMenu,
  highlightMenu,
}: Props) => {
  const screenWidth = Dimensions.get('window').width;
  console.log('🚀 ~ FoodProductModal ~ foodData:', foodData);

  return (
    <Modal visible={visible} onRequestClose={() => setIsVisible(false)} transparent>
      <View className="flex-1 justify-end items-center pb-[78px]">
        <TouchableWithoutFeedback onPress={() => setIsVisible(false)}>
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
            }}
          />
        </TouchableWithoutFeedback>
        <Animated.View className="w-full" entering={SlideInDown} pointerEvents="box-none">
          <FlatList
            data={foodData}
            keyExtractor={(item, index) => item?._id}
            horizontal
            showsHorizontalScrollIndicator={false}
            renderItem={({ item, index }) => {
              console.log('🚀 ~ FoodProductModal ~ item:', item);
              return (
                <View
                  style={{ width: screenWidth - 40 }}
                  className="p-[20px] bg-white rounded-[18.75px] mx-[10px]"
                >
                  <TouchableOpacity
                    onPress={() => setIsVisible(false)}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    style={{ position: 'absolute', top: 12, right: 12, zIndex: 10 }}
                    className="w-9 h-9 rounded-full bg-[#E5E5E5] justify-center items-center"
                  >
                    <AntDesign name="close" size={18} color="#333" />
                  </TouchableOpacity>
                  <View className="flex-row items-center justify-between">
                    <Image
                      source={{
                        uri: item?.variants?.[0]?.image?.[0] ?? DEFAULT_IMAGE,
                      }}
                      className="w-[86.21px] h-[91px] rounded-[3.75px] border border-white"
                    />
                    <View className="ml-[7.66px] justify-center gap-[5.75px]">
                      <Text className="text-[#6E6E6E] text-[10.31px]">
                        Product name: <Text className="text-black">{item?.name}</Text>
                      </Text>
                      <Text className="text-[#6E6E6E] text-[10.31px]">
                        Category: <Text className="text-black">{item?.category}</Text>
                      </Text>
                      <Text className="text-[#6E6E6E] text-[10.31px]">
                        Size: <Text className="text-black">{item?.cupSize || 'Medium'}</Text>
                      </Text>
                      <Text className="text-[#6E6E6E] text-[10.31px]">
                        Delivery to: <Text className="text-black">None</Text>
                      </Text>
                    </View>
                    <View className="h-[48px] w-[48px] rounded-[24px] bg-[#FF0000] justify-center items-center">
                      <Text className="text-white text-[13.41px] font-bold leading-[24.5]">{`#00${
                        index + 1
                      }`}</Text>
                    </View>
                  </View>
                  <View className="mt-[22.84px] flex-row justify-between">
                    <View className="w-[47%] p-[15.33px] rounded-[4.64px] border border-[#6E6E6E] items-center">
                      <Text className="text-[#6E6E6E] text-[10.31px]">Stock</Text>
                      <View className="px-[23px] mt-[15.32px] py-[11px] w-full border border-[#6E6E6E] rounded-[6.5px] items-center">
                        <Text className="text-[11.49px] text-[#6E6E6E]">
                          {item?.variants[0]?.stock}
                        </Text>
                      </View>
                    </View>
                    <View className="w-[47%] p-[15.33px] rounded-[4.64px] border border-[#6E6E6E] items-center">
                      <Text className="text-[#6E6E6E] text-[10.31px]">Price</Text>
                      <View className="px-[23px] mt-[15.32px] py-[11px] w-full border border-[#6E6E6E] rounded-[6.5px] items-center">
                        <Text className="text-[11.49px] text-[#6E6E6E]">
                          {item?.variants[0]?.price}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View className="flex-row justify-center items-center pt-[20px] gap-[12px]">
                    <TouchableOpacity
                      onPress={() =>
                        // setIsVisible(false)
                        {
                          removeMenu(item?._id);
                          if (!item.length) {
                            setIsVisible(false);
                          }
                        }
                      }
                      className="px-[20px] py-[10px] justify-center items-center rounded-[20px] bg-[#707070]"
                    >
                      <Text className="text-[13px] font-medium text-white">Remove item</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        // setIsVisible(false)
                        {
                          highlightMenu(item?._id);
                          if (!item.length) {
                            setIsVisible(false);
                          }
                        }
                      }
                      className="px-[24px] py-[10px] justify-center items-center rounded-[20px] bg-[#30C04F]"
                    >
                      <Text className="text-[13px] font-medium text-white">Display</Text>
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
