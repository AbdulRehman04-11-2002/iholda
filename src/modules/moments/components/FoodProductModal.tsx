import React, { useMemo } from 'react';
import { FlatList, Image, Text, TouchableOpacity, View, Dimensions } from 'react-native';
import Modal from 'react-native-modal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const DEFAULT_IMAGE = 'https://i.ibb.co/TRtHRG3/Untitled.png';

type Props = {
  visible: boolean;
  setIsVisible: (v: boolean) => void;
  foodData: any[];
  removeMenu: (id: string) => void;
  highlightMenu: (id: string) => void;
};

const FoodProductModal = ({
  visible,
  setIsVisible,
  foodData = [],
  removeMenu,
  highlightMenu,
}: Props) => {
  const insets = useSafeAreaInsets();
  const screenWidth = Dimensions.get('window').width;
  const cardWidth = useMemo(() => screenWidth - 40, [screenWidth]);

  return (
    <Modal
      isVisible={visible}
      onBackButtonPress={() => setIsVisible(false)}
      onBackdropPress={() => setIsVisible(false)}
      backdropOpacity={0.55}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      useNativeDriver
      hideModalContentWhileAnimating
      // ✅ THIS fixes "full screen modal look"
      style={{ margin: 0, justifyContent: 'flex-end' }}
    >
      {/* Bottom area (DON'T use flex-1 here) */}
      <View style={{ paddingBottom: Math.max(insets.bottom, 12) }} className="w-full pt-3">
        <FlatList
          data={foodData}
          keyExtractor={(item, index) => item?._id ?? String(index)}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          ItemSeparatorComponent={() => <View className="w-5" />}
          renderItem={({ item, index }) => {
            const img = item?.variants?.[0]?.image?.[0] ?? DEFAULT_IMAGE;
            const stock = item?.variants?.[0]?.stock ?? '--';
            const price = item?.variants?.[0]?.price ?? '--';

            return (
              <View
                style={{ width: cardWidth }}
                className="bg-white rounded-[18.75px] border-2 border-[#2B78FF] p-5"
              >
                {/* Header row */}
                <View className="flex-row items-center justify-between">
                  <Image
                    source={{ uri: img }}
                    className="w-[86.21px] h-[91px] rounded-[3.75px] border border-white bg-gray-100"
                  />

                  <View className="flex-1 ml-2">
                    <View className="gap-[5.75px]">
                      <Text className="text-[#6E6E6E] text-[10.31px]">
                        Product name:{' '}
                        <Text className="text-black font-semibold">{item?.name ?? '-'}</Text>
                      </Text>

                      <Text className="text-[#6E6E6E] text-[10.31px]">
                        Category:{' '}
                        <Text className="text-black font-semibold">
                          {item?.category?.name ?? '-'}
                        </Text>
                      </Text>

                      <Text className="text-[#6E6E6E] text-[10.31px]">
                        Size:{' '}
                        <Text className="text-black font-semibold">
                          {item?.cupSize || 'Medium'}
                        </Text>
                      </Text>

                      <Text className="text-[#6E6E6E] text-[10.31px]">
                        Delivery to: <Text className="text-black font-semibold">Worldwide</Text>
                      </Text>
                    </View>
                  </View>

                  <View className="h-[48px] w-[48px] rounded-full bg-[#FF0000] justify-center items-center ml-2">
                    <Text className="text-white text-[13.41px] font-extrabold">
                      {`#00${index + 1}`}
                    </Text>
                  </View>
                </View>

                {/* Stock / Price */}
                <View className="mt-6 flex-row justify-between">
                  <View className="w-[47%] p-4 rounded-[6px] border border-[#6E6E6E] items-center">
                    <Text className="text-[#6E6E6E] text-[10.31px]">Stock</Text>
                    <View className="mt-3 w-full py-3 border border-[#6E6E6E] rounded-[8px] items-center">
                      <Text className="text-[11.49px] text-[#6E6E6E]">{stock}</Text>
                    </View>
                  </View>

                  <View className="w-[47%] p-4 rounded-[6px] border border-[#6E6E6E] items-center">
                    <Text className="text-[#6E6E6E] text-[10.31px]">Price</Text>
                    <View className="mt-3 w-full py-3 border border-[#6E6E6E] rounded-[8px] items-center">
                      <Text className="text-[11.49px] text-[#6E6E6E]">{price}</Text>
                    </View>
                  </View>
                </View>

                {/* Buttons */}
                <View className="flex-row justify-center items-center pt-5 gap-3">
                  <TouchableOpacity
                    onPress={() => {
                      removeMenu(item?._id);
                      setIsVisible(false);
                    }}
                    className="px-5 py-2.5 justify-center items-center rounded-full bg-[#707070]"
                    activeOpacity={0.85}
                  >
                    <Text className="text-[13px] font-medium text-white">Remove item</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      highlightMenu(item?._id);
                      setIsVisible(false);
                    }}
                    className="px-6 py-2.5 justify-center items-center rounded-full bg-[#30C04F]"
                    activeOpacity={0.85}
                  >
                    <Text className="text-[13px] font-medium text-white">Display</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      </View>
    </Modal>
  );
};

export default FoodProductModal;
