import React, { useCallback } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  Pressable,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import Modal from 'react-native-modal';
import Icons from '../../../components/Icons';
import { useNavigation } from '@react-navigation/native';
import { useUserOrdersByRestaurantQuery } from '../../../services/cart/cart.query';
import MoneyText from '../../../components/price/MoneyText';

const DEFAULT_IMAGE = 'https://i.ibb.co/TRtHRG3/Untitled.png';

const PastOrder = ({ isPastOrder, setIsPastOrder, restaurantData }: any) => {
  const navigation: any = useNavigation();
  const restaurantId = restaurantData?._id;
  const { data: orders = [], isLoading } = useUserOrdersByRestaurantQuery(
    restaurantId,
    isPastOrder && !!restaurantId
  );

  const handleSkip = () => {
    setIsPastOrder(false);
    navigation.navigate('AddReview', { restaurantId: restaurantData?._id });
  };

  const handleSelectOrder = (orderId: string) => {
    setIsPastOrder(false);
    navigation.navigate('AddReview', { restaurantId: restaurantData?._id, orderId });
  };

  const renderItem = useCallback(
    ({ item }: { item: any }) => {
      const firstItem = item?.items?.[0];
      const imageUri = firstItem?.photo ?? DEFAULT_IMAGE;
      const displayName =
        item?.items?.length > 1
          ? `${firstItem?.name ?? 'Order'} +${item.items.length - 1} more`
          : firstItem?.name ?? `Order #${item?.orderNumber ?? item?._id}`;

      return (
        <View className="flex-row py-3 rounded-lg px-2 items-center justify-between pr-4">
          <View className="flex-row items-center flex-1">
            <Image
              source={{ uri: imageUri }}
              style={{ borderRadius: 5 }}
              className="h-[70px] w-[65px] ml-2"
              resizeMode="cover"
            />
            <View className="ml-4 flex-1">
              <Text className="text-[#000] font-normal text-[12px] tracking-[0.2px]">
                {displayName}
              </Text>
              <Text className="text-[#727272] text-[11px] mt-0.5">
                #{item?.orderNumber} ·{' '}
                <MoneyText
                  amount={item?.amountAfterDiscount ?? item?.amount}
                  sourceCurrency={item?.currencyUnit ?? 'USD'}
                  className="text-[#727272] text-[11px] mt-0.5"
                />
              </Text>
              {item?.orderStatus ? (
                <Text className="text-[#0A0A0A] text-[10px] mt-0.5">{item.orderStatus}</Text>
              ) : null}
            </View>
          </View>
          <TouchableOpacity
            style={{
              borderColor: 'black',
              borderRadius: 20,
              borderWidth: 2,
              paddingHorizontal: 15,
              paddingVertical: 5,
            }}
            onPress={() => handleSelectOrder(item?._id)}
          >
            <Text className="text-black text-[11.2px]">Select</Text>
          </TouchableOpacity>
        </View>
      );
    },
    [navigation, restaurantData?._id]
  );

  return (
    <Modal
      isVisible={isPastOrder}
      onBackdropPress={() => setIsPastOrder(false)}
      onBackButtonPress={() => setIsPastOrder(false)}
      className="justify-end m-0"
    >
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full py-[20px] rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View
            style={{ justifyContent: 'space-between', marginHorizontal: 10 }}
            className="flex-row items-center w-full"
          >
            <Pressable onPress={() => setIsPastOrder(false)} className="ml-15">
              <Icons.CrossIcon />
            </Pressable>
            <Text className="text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
              Select Past Order
            </Text>
            <TouchableOpacity onPress={handleSkip}>
              <Text
                style={{ color: '#727272', fontSize: 16, marginRight: 20, fontStyle: 'italic' }}
              >
                Skip
              </Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              width: '100%',
              borderBottomColor: '#E3E3E3',
              borderWidth: 0.5,
              marginTop: 10,
            }}
          />
          <View className="mt-10 flex-1">
            {isLoading ? (
              <View className="flex-1 justify-center items-center py-12">
                <ActivityIndicator size="large" color="#000" />
              </View>
            ) : !orders?.length ? (
              <View className="flex-1 justify-center items-center py-12">
                <Text className="text-[#727272] text-center">
                  No past orders for this restaurant
                </Text>
              </View>
            ) : (
              <FlatList
                data={orders}
                showsVerticalScrollIndicator={false}
                keyExtractor={item => item._id}
                renderItem={renderItem}
                onEndReachedThreshold={0.7}
                contentContainerStyle={{ paddingBottom: 130 }}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default PastOrder;
