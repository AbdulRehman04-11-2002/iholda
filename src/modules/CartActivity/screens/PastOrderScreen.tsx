import React from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, useWindowDimensions } from 'react-native';
import Share from '../../../../assets/svg/shareArrow.svg';
import { useNavigation } from '@react-navigation/native';
import { useUserOrdersQuery } from '../../../services/cart/cart.query';
import { SearchingSvg } from '../../../components/Loader';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import Screen from '../../../components/Screen';

const PastOrderItem = ({ item }) => {
  // Format date from createdAt
  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: '2-digit',
    });
  };

  const navigation = useNavigation();
  const handleViewPress = item => {
    // Get the productId (itemId) from the first item in the order
    const productId = item?.items?.[0]?.itemId;
    console.log(productId, 'productId for review');
    navigation.navigate('AddReview', {
      productId: productId,
    });
  };
  const imageUri = item?.items?.[0]?.photo || 'https://picsum.photos/200';

  return (
    <View className="flex-row bg-white rounded-xl shadow-md shadow-gray-500 border-[1px] border-gray-300 my-2 mx-3 items-start">
      <Image
        resizeMode="cover"
        source={{ uri: imageUri }}
        className="w-[142px] h-full rounded-lg"
      />
      <View className="flex-1 px-3 py-3 justify-between">
        <Text className="text-black font-semibold">Order #{item.orderNumber}</Text>
        <Text className="text-gray-500 text-xs">
          Amount: {item.amount} {item.currencyUnit}
        </Text>
        <Text className="text-gray-500 text-xs">Delivery Address: {item.deliveryAddress}</Text>
        <Text className="text-green-600 font-medium text-xs mt-1">{item.orderStatus}</Text>

        <View className="flex-row items-center justify-between mt-1">
          <Text className="text-[10px] text-[#000000] mr-1">
            Date: {formatDate(item.createdAt)}
          </Text>
          <View className="flex-row ">
            <TouchableOpacity
              onPress={() => handleViewPress(item)}
              className="py-2 px-3 bg-[#000000] rounded-full"
            >
              <Text className="text-white text-[10px]">Review Order</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Share />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

export default function PastOrderScreen() {
  const { width: screenWidth } = useWindowDimensions();
  const stateIllustrationWidth = Math.max(220, Math.min(screenWidth - 48, 300));
  const { data: orders, isLoading, refetch } = useUserOrdersQuery();

  // Loading state
  if (isLoading) {
    return (
      <Screen background="white" statusBarStyle="dark-content">
        <View className="flex-1 justify-center items-center bg-white" style={{ paddingBottom: 72 }}>
          <SearchingSvg width={stateIllustrationWidth} label="Loading past orders..." />
        </View>
      </Screen>
    );
  }

  // Empty state
  if (!orders || orders.length === 0) {
    return (
      <Screen background="white" statusBarStyle="dark-content">
        <View className="flex-1 justify-center items-center bg-white" style={{ paddingBottom: 72 }}>
          <NoItemsFoundSvg width={stateIllustrationWidth} label="No past orders found" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen background="white" statusBarStyle="dark-content">
      <View className="flex-1 bg-white">
        <FlatList
          data={orders}
          keyExtractor={item => item._id}
          renderItem={({ item }) => <PastOrderItem item={item} />}
          refreshing={isLoading}
          onRefresh={refetch}
        />
      </View>
    </Screen>
  );
}
