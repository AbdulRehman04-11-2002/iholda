import React from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, useWindowDimensions } from 'react-native';
import ShareIcon from '../../../../assets/svg/shareArrow.svg';
import { useNavigation } from '@react-navigation/native';
import RNShare from 'react-native-share';
import { toast } from 'sonner-native';
import { useUserOrdersQuery } from '../../../services/cart/cart.query';
import { SearchingSvg } from '../../../components/Loader';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import MoneyText from '../../../components/price/MoneyText';
import { createOrderAppLink, createOrderShareMessage } from '../../../utils/deepLinks';
import { formatOrderValueLabel, getOrderDetailsRouteName, isGiftOrder } from '../../../utils/order';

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
    if (isGiftOrder(item)) {
      navigation.navigate('MomentsStackNav', {
        screen: getOrderDetailsRouteName(item),
        params: { orderId: item?._id },
      });
      return;
    }

    // Get the productId (itemId) from the first item in the order
    const productId = item?.items?.[0]?.itemId;
    console.log(productId, 'productId for review');
    navigation.navigate('AddReview', {
      productId: productId,
    });
  };

  const handleSharePress = async () => {
    if (!item?._id) {
      toast.error('Unable to share this order right now');
      return;
    }

    try {
      const appLink = createOrderAppLink(item._id);
      await RNShare.open({
        message: createOrderShareMessage({
          orderId: item._id,
          orderNumber: item?.orderNumber,
        }),
        title:
          item?.orderNumber != null
            ? `View order #${item.orderNumber}`
            : 'View this order on iHolda',
        url: appLink,
      });
    } catch (error: any) {
      if (error?.message && !error.message.includes('User did not share')) {
        console.error('Past order share error:', error);
        toast.error('Failed to share');
      }
    }
  };
  const imageUri = item?.items?.[0]?.photo || 'https://picsum.photos/200';

  return (
    <View className="flex-row bg-white rounded-xl shadow-sm shadow-gray-500 border-[1px] border-gray-300 my-2 mx-3 items-start">
      <Image
        resizeMode="cover"
        source={{ uri: imageUri }}
        className="w-[142px] h-full rounded-lg"
      />
      <View className="flex-1 px-3 py-3 justify-between">
        <Text className="text-black font-semibold">Order #{item.orderNumber}</Text>
        <Text className="text-gray-500 text-xs">
          Amount:{' '}
          <MoneyText
            amount={item.amount}
            sourceCurrency={item.currencyUnit || 'USD'}
            className="text-gray-500 text-xs"
          />
        </Text>
        <Text className="text-gray-500 text-xs">
          Delivery Address: {item.deliveryAddress || 'Delivery details pending'}
        </Text>
        <Text className="text-green-600 font-medium text-xs mt-1">
          {formatOrderValueLabel(item.orderStatus)}
        </Text>

        <View className="flex-row items-center justify-between mt-1">
          <Text className="text-[10px] text-[#000000] mr-1">
            Date: {formatDate(item.createdAt)}
          </Text>
          <View className="flex-row ">
            <TouchableOpacity
              onPress={() => handleViewPress(item)}
              className="py-2 px-3 bg-[#000000] rounded-full"
            >
              <Text className="text-white text-[10px]">
                {isGiftOrder(item) ? 'View Gift' : 'Review Order'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSharePress}>
              <ShareIcon />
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
      <View className="flex-1 justify-center items-center bg-white" style={{ paddingBottom: 72 }}>
        <SearchingSvg width={stateIllustrationWidth} label="Loading past orders..." />
      </View>
    );
  }

  // Empty state
  if (!orders || orders.length === 0) {
    return (
      <View className="flex-1 justify-center items-center bg-white" style={{ paddingBottom: 72 }}>
        <NoItemsFoundSvg width={stateIllustrationWidth} label="No past orders found" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <FlatList
        data={orders}
        keyExtractor={item => item._id}
        renderItem={({ item }) => <PastOrderItem item={item} />}
        refreshing={isLoading}
        onRefresh={refetch}
      />
    </View>
  );
}
