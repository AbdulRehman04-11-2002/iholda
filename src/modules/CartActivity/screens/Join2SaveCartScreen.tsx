import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../services/client/error';
import { useJoinToSaveGroupMutation } from '../../../services/products/products.mutation';
import Screen from '../../../components/Screen';
import MoneyText from '../../../components/price/MoneyText';

const Join2SaveCartScreen = ({ route, navigation }: any) => {
  const { productData, selectedVariant, joinToSaveId } = route.params;
  const joinToSaveGroupMutation = useJoinToSaveGroupMutation();
  const [quantity, setQuantity] = useState(1);
  const [isAgreedToTerms, setIsAgreedToTerms] = useState(false);

  // Calculate prices
  const originalPrice = selectedVariant?.price || 0;
  const discountPercentage = 50; // You can adjust this or fetch from API
  const discountAmount = originalPrice * (discountPercentage / 100);
  const finalPrice = originalPrice - discountAmount;

  const handleRemoveProduct = () => {
    // Navigate back to previous screen or product list
    navigation.goBack();
  };

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity < 1) {
      handleRemoveProduct();
      return;
    }

    if (newQuantity > 1) {
      toast.error('Only one product can be processed through Join2Save.');
      setQuantity(1);
      return;
    }

    if (newQuantity === 1) {
      setQuantity(1);
    } else {
      setQuantity(newQuantity);
    }
  };

  const handleStartJoin2Save = async () => {
    if (!isAgreedToTerms) {
      toast.error('Please agree to the terms before proceeding');
      return;
    }

    try {
      // Extract shop ID - handle both string and Shop object
      const shopId =
        typeof productData?.product?.shop === 'string'
          ? productData.product.shop
          : productData?.product?.shop?._id;

      console.log(joinToSaveId, shopId, 'params');

      if (!joinToSaveId) {
        toast.error('Join2Save group ID is missing');
        return;
      }
      if (!shopId) {
        toast.error('Shop ID is missing');
        return;
      }

      const response: any = await joinToSaveGroupMutation.mutateAsync({ joinToSaveId, shopId });
      console.log(response, 'responseData');

      // API returns { status, msg, data: { _id, creator, shop, users, ... } }
      const joinedGroup = response?.data ?? response?.joinToSaveItem;
      const message = response?.msg ?? response?.message;

      if (response.status && joinedGroup) {
        toast.success(
          typeof message === 'string' && message.trim().length ? message : 'Joined successfully'
        );
        navigation.navigate('Join2SaveGroupScreen', {
          selectedVariant: selectedVariant?._id,
        });
      } else {
        toast.error(
          typeof message === 'string' && message.trim().length
            ? message
            : 'Failed to join Join2Save group'
        );
      }
    } catch (error) {
      console.error('Join2Save Error:', error);
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Screen background="white" statusBarStyle="dark-content">
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="chevron-back" color="black" size={24} />
          </TouchableOpacity>
          <View className="absolute left-0 right-0 items-center">
            <Text className="text-lg font-semibold text-center">Cart</Text>
          </View>
        </View>

        <View className="flex-1 flex-row">
          <ScrollView className="flex-1">
            {/* Product Item */}
            <View className="flex-row p-4 border-b border-gray-200">
              <Image
                source={{ uri: selectedVariant?.image?.[0] || 'https://picsum.photos/200' }}
                className="w-20 h-20 mr-4 rounded-md"
                resizeMode="cover"
              />
              <View className="flex-1 justify-between my-1">
                <View className="flex-row justify-between">
                  <Text className="text-base font-semibold">
                    {productData?.product?.name || 'Product'}
                  </Text>
                  <View className="">
                    <TouchableOpacity
                      className="bg-red-600 p-[1px] rounded-full"
                      onPress={handleRemoveProduct}
                    >
                      <MaterialIcon name="close" color="white" size={20} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View className="flex-row justify-between">
                  <MoneyText
                    amount={selectedVariant?.price || 0}
                    sourceCurrency="USD"
                    className="text-base font-semibold"
                  />
                  <View className="flex-row items-center">
                    <TouchableOpacity
                      onPress={() => handleQuantityChange(quantity - 1)}
                      className="p-1 border border-gray-300 rounded-full"
                    >
                      <Icon name="remove" color="black" size={16} />
                    </TouchableOpacity>
                    <Text className="text-base mx-2">{quantity}</Text>
                    <TouchableOpacity
                      onPress={() => handleQuantityChange(quantity + 1)}
                      className="p-1 border border-gray-300 rounded-full"
                    >
                      <Icon name="add" color="black" size={16} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Fixed Bottom Section */}
          <View className="absolute bottom-0 left-0 right-0">
            {/* Payment Method */}
            <TouchableOpacity className="flex-row justify-between items-center p-4 border-b border-gray-200 bg-white">
              <Text className="text-base">Payment method</Text>
              <Text className="text-gray-500">Add</Text>
            </TouchableOpacity>

            {/* Discount Code */}
            <TouchableOpacity className="flex-row justify-between items-center p-4 border-b border-gray-200 bg-white">
              <Text className="text-base">Discount code</Text>
              <Text className="text-blue-500">Join2Save</Text>
            </TouchableOpacity>

            {/* Terms Checkbox */}
            <View className="p-4 border-b border-gray-200 bg-white">
              <TouchableOpacity
                className="flex-row items-center"
                onPress={() => setIsAgreedToTerms(!isAgreedToTerms)}
              >
                <View
                  className={`w-5 h-5 items-center justify-center border border-gray-300 mr-2 ${
                    isAgreedToTerms ? 'bg-blue-500' : 'bg-white'
                  }`}
                >
                  {isAgreedToTerms && <MaterialIcon name="check" size={18} />}
                </View>
                <Text>By ticking this box, you agree to these terms.</Text>
              </TouchableOpacity>

              <View className="mt-2 space-y-1">
                <Text className="text-xs text-gray-600">
                  1. Your payment secures and starts the group buy but does not guarantee the
                  advertised discount.
                </Text>
                <Text className="text-xs text-gray-600">
                  2. The discount applies only when the required number of participants join within
                  the buying period.
                </Text>
                <Text className="text-xs text-gray-600">
                  3. If the group size isn't met, all payments will be fully refunded.
                </Text>
                <Text className="text-xs text-gray-600">
                  4. Join2Save Price does not include delivery fee.
                </Text>
                <Text className="text-xs text-gray-600">
                  5. Group creators are responsible for inviting others to join. Read more
                </Text>
              </View>
            </View>

            {/* Price Summary */}
            <View className="p-4 space-y-2 bg-white">
              <View className="flex-row justify-between">
                <Text className="text-gray-600">Original Price:</Text>
                <MoneyText amount={originalPrice} sourceCurrency="USD" />
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-600">Join2Save Discount ({discountPercentage}%):</Text>
                <MoneyText
                  amount={-discountAmount}
                  sourceCurrency="USD"
                  className="text-green-600"
                />
              </View>
              <View className="flex-row justify-between mt-2 mb-8">
                <Text className="font-bold">Total:</Text>
                <MoneyText amount={finalPrice} sourceCurrency="USD" className="font-bold" />
              </View>

              {/* Pay & Start Join2Save Button */}
              <TouchableOpacity
                className={`mt-4 p-4 rounded-full ${isAgreedToTerms ? 'bg-black' : 'bg-gray-300'}`}
                disabled={!isAgreedToTerms}
                onPress={handleStartJoin2Save}
              >
                <Text className="text-center text-white font-semibold">Pay & start Join2Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
};

export default Join2SaveCartScreen;
