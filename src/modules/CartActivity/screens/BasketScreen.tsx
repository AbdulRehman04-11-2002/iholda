import React from 'react';
import { View, Text, TouchableOpacity, FlatList, Image } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import AntIcon from 'react-native-vector-icons/AntDesign';
import Icon from 'react-native-vector-icons/FontAwesome';
import {
  updateQuantity,
  removeFromCart,
  toggleSelectItem,
  toggleSelectAll,
} from '../../../store/shopping/shoppingslice';
import type { RootState } from '../../../store/store';
import { useNavigation } from '@react-navigation/native';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../services/client/error';
import { useAddBookmarkMutation } from '../../../services/bookmarks/bookmarks.mutation';
import MoneyText from '../../../components/price/MoneyText';
import { formatMeasurementLabel } from '../../../utils/productMeasurement';

const BasketScreen = ({}) => {
  const dispatch = useDispatch();
  const navigation: any = useNavigation();
  const addBookmarkMutation = useAddBookmarkMutation();
  const { items, totalAmount, totalQuantity, totalSelectedItems } = useSelector(
    (state: RootState) => state.shoppingSlice
  );
  const selectAll = items.length > 0 && items.every(item => item.selected);

  const handleToggleSelectAll = () => {
    dispatch(toggleSelectAll(!selectAll));
  };
  const isExistingBookmarkMessage = (message?: unknown) =>
    typeof message === 'string' && message.toLowerCase().includes('bookmark already exist');

  const handleBookmark = async (productId: any, variantId: any) => {
    if (!productId || !variantId) {
      toast.error('Unable to save this item for later');
      return;
    }

    try {
      const response: any = await addBookmarkMutation.mutateAsync({
        entity: variantId,
        entityType: 'product',
      });

      const ok =
        response?.status === true || response?.success === true || response?.statusCode === 200;
      const responseMessage =
        typeof response?.message === 'string'
          ? response.message
          : typeof response?.msg === 'string'
          ? response.msg
          : '';
      const isExistingBookmark = isExistingBookmarkMessage(responseMessage);

      if (ok || isExistingBookmark) {
        dispatch(removeFromCart({ productId, variantId }));
        toast.success('Item saved for later');
      } else {
        toast.error(
          typeof response?.message === 'string' && response.message.trim().length
            ? response.message
            : typeof response?.msg === 'string' && response.msg.trim().length
            ? response.msg
            : 'Failed to save item for later'
        );
      }
    } catch (error) {
      const errorMessage = getApiErrorMessage(error);
      if (isExistingBookmarkMessage(errorMessage)) {
        dispatch(removeFromCart({ productId, variantId }));
        toast.success('Item saved for later');
        return;
      }

      console.error('Error saving bookmark:', error);
      toast.error(errorMessage);
    }
  };

  const handleToggleSelectItem = (productId, variantId) => {
    dispatch(toggleSelectItem({ productId, variantId }));
  };

  const handleUpdateQuantity = (productId, variantId, type) => {
    const item = items.find(item => item._id === productId && item.variantId === variantId);
    if (item) {
      if (type === 'increase' && typeof item.stock === 'number') {
        if (item.stock <= 0) {
          toast.error('This item is out of stock');
          return;
        }
        if (item.quantity >= item.stock) {
          toast.error(`Only ${item.stock} item left in stock`);
          return;
        }
      }

      const newQuantity = type === 'increase' ? item.quantity + 1 : Math.max(0, item.quantity - 1);

      dispatch(updateQuantity({ productId, variantId, quantity: newQuantity }));
    }
  };

  const handleCheckout = () => {
    if (totalSelectedItems === 0) {
      toast.error('Please select at least one item to proceed to checkout');
      return;
    }

    navigation.navigate('CheckoutScreen');
  };

  const renderItem = ({ item }) => {
    return (
      <View className="flex-row items-center rounded-2xl py-2 px-4 border-b border-gray-200 bg-[#F4F4F4] mb-3">
        {/* Selection Radio Button */}
        <TouchableOpacity
          onPress={() => handleToggleSelectItem(item._id, item.variantId)}
          className="mr-4 w-6 h-6 justify-center items-center"
        >
          <View className="w-6 h-6 rounded-full border-2 border-gray-400 justify-center items-center bg-white">
            {item.selected && <View className="w-3 h-3 rounded-full bg-black" />}
          </View>
        </TouchableOpacity>

        {/* Product Image */}
        <Image source={{ uri: item.image }} className="w-24 h-24 rounded-lg mr-4" />

        {/* Product Info */}
        <View className="flex-1">
          <Text className="font-semibold ">{item.name}</Text>
          <Text className="text-gray-500 text-xs">
            Price: <MoneyText amount={item.price} sourceCurrency="USD" className="text-gray-500 text-xs" />
          </Text>
          <Text className="text-gray-500 text-xs">
            Size: {formatMeasurementLabel(item.size)}
          </Text>
          <Text className="text-gray-500 text-xs mb-2">Color: {item.color}</Text>

          <View className="flex-row justify-between">
            <View>
              <Text className="text-green-600 text-xs mb-1">
                {item.inStock ? 'Still in stock' : 'Out of stock'}
              </Text>
              <View className="p-1 px-2 rounded-full border-[1px] border-black self-start bg-white">
                <TouchableOpacity onPress={() => handleBookmark(item._id, item.variantId)}>
                  <Text className="text-[black] text-xs">Save for later</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View className="flex-row items-center mr-2">
              <TouchableOpacity
                onPress={() => handleUpdateQuantity(item._id, item.variantId, 'decrease')}
                className={`p-[4px] px-[6px] ${
                  item.quantity > 1 ? 'bg-[#333333]' : 'bg-red-500'
                } rounded-full`}
              >
                {item.quantity > 1 ? (
                  <Icon name="minus" size={16} color={'white'} />
                ) : (
                  <AntIcon name="close" size={16} color={'white'} />
                )}
              </TouchableOpacity>
              <Text className="px-3">{item.quantity}</Text>
              <TouchableOpacity
                onPress={() => handleUpdateQuantity(item._id, item.variantId, 'increase')}
                className="p-[4px] px-[6px] bg-[#333333] rounded-full"
              >
                <Icon name="plus" size={16} color={'white'} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-white">
      <View className="flex-1">
        {/* Header with total items */}
        <View className="p-4 border-b border-gray-200 flex-row justify-between items-center">
          <Text className="text-xl font-bold">My Cart</Text>
          <Text className="text-gray-600">{totalQuantity} items</Text>
        </View>

        {/* Select All Radio Button */}
        <TouchableOpacity onPress={handleToggleSelectAll} className="flex-row items-center p-4">
          <View className="w-6 h-6 rounded-full border-2 border-gray-400 justify-center items-center mr-2 bg-white">
            {selectAll && <View className="w-3 h-3 rounded-full bg-black" />}
          </View>
          <Text className="text-lg font-bold">All</Text>
        </TouchableOpacity>

        {/* Cart Items */}
        <FlatList
          data={items}
          keyExtractor={item => `${item._id}-${item.variantId}`}
          renderItem={renderItem}
          ListEmptyComponent={
            <View className="p-8 items-center">
              <Text className="text-lg text-gray-500">Your cart is empty</Text>
            </View>
          }
          contentContainerStyle={{ paddingHorizontal: 0, paddingBottom: 120 }}
        />
      </View>

      {/* Fixed Total and Checkout Button at Bottom */}
      {items.length > 0 && (
        <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-gray-600">Total selected ({totalSelectedItems} items)</Text>
            <MoneyText amount={totalAmount} sourceCurrency="USD" className="text-xl font-bold" />
          </View>
          <TouchableOpacity onPress={handleCheckout} className="bg-red-500 p-4 rounded-full">
            <Text className="text-white text-center font-bold">Check out</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default BasketScreen;
