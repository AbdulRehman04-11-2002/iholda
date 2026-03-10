import React from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner-native';
import { useToggleFriendOrderStatusMutation } from '../../../services/cart/cart.mutation';
import { useFriendOrdersQuery } from '../../../services/cart/cart.query';
import {
  setDirectPurchase,
  setFriendOrderRequestId,
  setSelectedUser,
  setSelectedUserId,
} from '../../../store/shopping/checkoutslice';
import type { CartItem } from '../../../store/shopping/shoppingslice';
import { SearchingSvg } from '../../../components/Loader';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import MoneyText from '../../../components/price/MoneyText';
import { formatMeasurementLabel } from '../../../utils/productMeasurement';

const BuyRequestScreen = () => {
  const navigation: any = useNavigation();
  const dispatch = useDispatch();
  const { width: screenWidth } = useWindowDimensions();
  const stateIllustrationWidth = Math.max(220, Math.min(screenWidth - 48, 300));
  const toggleFriendOrderStatusMutation = useToggleFriendOrderStatusMutation();

  // Fetch friend order requests data
  const { data, isLoading, isError, refetch } = useFriendOrdersQuery();

  const handleToggleStatus = async (orderId, status) => {
    try {
      const response: any = await toggleFriendOrderStatusMutation.mutateAsync({
        orderId,
        status,
      });

      const ok =
        response?.status === true ||
        response?.success === true ||
        response?.statusCode === 200 ||
        response?.status === 200;

      if (ok) {
        toast.success(
          status === 'accepted' ? 'Order accepted successfully' : 'Order rejected successfully'
        );

        // Refetch data after status change
        refetch();
      } else {
        toast.error(response.message || `Failed to ${status} order`);
      }
    } catch (error) {
      console.error(`Error ${status} order:`, error);
      toast.error(`Failed to ${status} order`, { description: 'Please try again' });
    }
  };

  const buildDirectPurchaseItem = (item: any): CartItem | null => {
    const variant = item?.variants;
    const product = variant?.product;

    if (!variant?._id || !product?._id) {
      return null;
    }

    const variantImage = Array.isArray(variant?.image) ? variant.image[0] : variant?.image;
    const productImage = Array.isArray(product?.image) ? product.image[0] : product?.image;
    const parsedPrice = Number(variant?.price);
    const parsedQuantity = Number(item?.quantity);
    const parsedStock = Number(variant?.stock);
    const shopId = typeof product?.shop === 'string' ? product.shop : product?.shop?._id;

    return {
      _id: product._id,
      name: product?.name || 'Requested item',
      image: variantImage || productImage || 'https://picsum.photos/200',
      price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
      quantity: Number.isFinite(parsedQuantity) && parsedQuantity > 0 ? parsedQuantity : 1,
      selected: true,
      shopId,
      size: formatMeasurementLabel(variant?.size, product?.measurementTypeUnit),
      color: variant?.color || '',
      variantId: variant._id,
      stock: Number.isFinite(parsedStock) ? parsedStock : undefined,
      inStock: Number.isFinite(parsedStock) ? parsedStock > 0 : true,
    };
  };

  const handleAcceptAndBuy = (item: any) => {
    if (!item?._id) {
      toast.error('Unable to find this friend order request');
      return;
    }

    const directPurchaseItem = buildDirectPurchaseItem(item);
    if (!directPurchaseItem) {
      toast.error('Unable to start checkout for this request');
      return;
    }

    dispatch(setDirectPurchase(directPurchaseItem));
    dispatch(setFriendOrderRequestId(item._id));

    const senderId = item?.sender?._id || item?.sender?.id || item?.sender?.userId;
    const senderUserName =
      typeof item?.sender?.userName === 'string'
        ? item.sender.userName
        : typeof item?.sender?.username === 'string'
        ? item.sender.username
        : '';
    const normalizedSenderUserName = senderUserName.replace(/^@/, '').trim();
    const senderTag = normalizedSenderUserName ? `@${normalizedSenderUserName}` : undefined;

    if (senderId) {
      dispatch(setSelectedUserId(senderId));
    }
    if (item?.sender) {
      dispatch(setSelectedUser(item.sender));
    }

    navigation.navigate('CheckoutScreen', {
      friendOrderId: item._id,
      selectedUserId: senderId,
      selectedUser: item.sender,
      ...(senderTag ? { deliveryAddress: senderTag } : {}),
    });
  };

  // Handle loading state
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white" style={{ paddingBottom: 72 }}>
        <SearchingSvg width={stateIllustrationWidth} label="Loading buy requests..." />
      </View>
    );
  }

  // Handle error state
  if (isError) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <Text className="text-red-500">Failed to load friend order requests</Text>
        <TouchableOpacity
          className="mt-4 px-4 py-2 bg-gray-200 rounded-full"
          onPress={() => refetch()}
        >
          <Text>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Handle empty requests
  if (!data || data.friendsOrders.length === 0) {
    return (
      <View
        className="flex-1 justify-center items-center bg-white p-4"
        style={{ paddingBottom: 72 }}
      >
        <NoItemsFoundSvg width={stateIllustrationWidth} label="No friend order requests" />
      </View>
    );
  }

  // Component to render a single buy request item
  const BuyRequestItem = ({ item }) => {
    const [isNoteExpanded, setIsNoteExpanded] = React.useState(false);
    const product = item.variants.product;
    const imageUri =
      item.variants?.image?.[0] || product?.image?.[0] || 'https://picsum.photos/200';
    const senderUserName =
      typeof item?.sender?.userName === 'string'
        ? item.sender.userName
        : typeof item?.sender?.username === 'string'
        ? item.sender.username
        : 'username';
    const normalizedSenderUserName = senderUserName.replace(/^@/, '').trim();
    const noteText = typeof item?.note === 'string' ? item.note.trim() : '';
    const notePreviewLength = 90;
    const hasLongNote = noteText.length > notePreviewLength;
    const displayedNote =
      hasLongNote && !isNoteExpanded
        ? `${noteText.slice(0, notePreviewLength).trim()}....`
        : noteText;

    return (
      <View className="flex-1 bg-white rounded-xl shadow-sm shadow-gray-500 border-[1px] border-gray-300 my-2 mx-3 items-start">
        <View className="flex-row">
          <Image
            resizeMode="cover"
            source={{ uri: imageUri }}
            className="w-[142px] h-full rounded-l-xl"
          />
          <View className="flex-1 px-3 py-3 justify-between">
            <Text className="text-black font-semibold" numberOfLines={2}>
              {product.name}
            </Text>
            <Text className="text-gray-500 text-xs">
              Price:{' '}
              <MoneyText
                amount={
                  Number.isFinite(Number(item?.variants?.price)) ? Number(item.variants.price) : 1500
                }
                sourceCurrency="USD"
                className="text-gray-500 text-xs"
              />
            </Text>
            <Text className="text-gray-500 text-xs">
              Size: {formatMeasurementLabel(item?.variants?.size, item?.variants?.product?.measurementTypeUnit)}
            </Text>
            <Text className="text-green-600 font-medium text-xs mt-3">
              {item.variants.stock > 0 ? 'Still in stock' : 'Out of stock'}
            </Text>

            <View className="flex-row items-center justify-between mt-1 w-full">
              <TouchableOpacity
                className="flex-1 py-2 bg-[#EBEBEB] rounded-full mr-1"
                onPress={() => handleToggleStatus(item._id, 'rejected')}
              >
                <Text className="text-black text-sm text-center">Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 py-2 bg-[#FF3A3A] rounded-full ml-1"
                onPress={() => handleAcceptAndBuy(item)}
              >
                <Text className="text-white text-sm text-center">Accept & Buy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View className="flex-row items-center my-2 mx-3 mr-4">
          <Image
            source={{ uri: item?.sender?.photo || 'https://picsum.photos/200' }}
            className="w-10 h-10 rounded-full"
          />
          <Text className="flex-1 ml-2 font-medium" numberOfLines={1} ellipsizeMode="tail">
            @{normalizedSenderUserName || 'username'}
          </Text>
        </View>
        {noteText ? (
          <View className="mx-3 mb-3">
            <Text className="text-[12px] leading-6 text-black">
              {displayedNote}
              {hasLongNote && !isNoteExpanded ? (
                <Text className="font-semibold text-black" onPress={() => setIsNoteExpanded(true)}>
                  view all
                </Text>
              ) : null}
            </Text>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-white">
      <FlatList
        data={data.friendsOrders}
        keyExtractor={item => item._id}
        renderItem={({ item }) => <BuyRequestItem item={item} />}
        refreshing={isLoading}
        onRefresh={refetch}
      />
    </View>
  );
};

export default BuyRequestScreen;
