import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Pressable,
} from 'react-native';
import Icon from 'react-native-vector-icons/Entypo';
import Tick from '../../../../assets/svg/righttick.svg';
const CheckoutScreen = () => {
  const [quantity, setQuantity] = useState(1);
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);

  const originalPrice = 1000;
  const discountAmount = 500;
  const total = originalPrice - discountAmount;

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      {/* Top Product Section */}
      <View className="p-4 mt-8">
        <View className="flex-row items-center justify-between p-2 bg-white rounded-lg">
          <View className="flex-row flex-1">
            <Image
              source={{ uri: 'https://picsum.photos/200' }}
              className="w-16 h-16 rounded-md"
            />
            <View className="ml-3 justify-between flex-1">
              <Text className="text-base font-medium">Black Shoes</Text>
              <View className="flex-row items-center justify-between ">
              <Text className="text-gray-600">{originalPrice}CFA</Text>
              <View className="flex-row items-center">
            <TouchableOpacity
              onPress={() => quantity > 1 && setQuantity(q => q - 1)}
              className=""
            >
              <Icon name='circle-with-minus' size={25} />
            </TouchableOpacity>
            <Text className="mx-1 min-w-[20px] text-center">{quantity}</Text>
            <TouchableOpacity
              onPress={() => setQuantity(q => q + 1)}
              className=""
            >
              <Icon name='circle-with-plus' size={25} />
            </TouchableOpacity>
          </View>
            </View>
            </View>
          </View>
          
          {/* Quantity Controls */}
          
        </View>
      </View>

      {/* Bottom Section */}
      <View className="mt-auto p-4">
        {/* Payment Method */}
        <TouchableOpacity className="flex-row items-center justify-between py-4 border-b border-gray-200">
          <Text className="text-base">Payment method</Text>
          <View className="flex-row items-center">
            <Text className="text-gray-400 mr-1">Add</Text>
           
            <Icon name='chevron-right' size={25} />
          
          </View>
        </TouchableOpacity>

        {/* Discount Code */}
        <View className="flex-row items-center justify-between py-4 border-b border-gray-200">
          <Text className="text-base">Discount code</Text>
          <Text className="text-gray-600">Join2Save</Text>
        </View>

        {/* Terms and Conditions */}
        <View className="mt-4">
          <TouchableOpacity
            onPress={() => setIsTermsAccepted(!isTermsAccepted)}
            className="flex-row items-start mb-4"
          >
            <View className={`w-5 relative h-5 border rounded mr-2 ${isTermsAccepted ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`} />
            {isTermsAccepted && <View className='absolute top-0 left-0'><Tick/></View>}
            <Text className="flex-1 text-sm text-gray-600">
              By ticking this box, you agree to these terms.
            </Text>
          </TouchableOpacity>

          <View className="mb-4">
            <Text className="text-sm text-gray-600 mb-1">1. Your payment secures and starts the group buy but does not guarantee the advertised discount.</Text>
            <Text className="text-sm text-gray-600 mb-1">2. The discount applies only when the required number of participants join within the buying period.</Text>
            <Text className="text-sm text-gray-600 mb-1">3. If the group size isn't met, all payments will be fully refunded.</Text>
            <Text className="text-sm text-gray-600">4. Join2Save Price does not include delivery fee</Text>
          </View>
        </View>
        </View>
        {/* Price Summary */}
        <View className="py-6 px-6 bg-white rounded-t-3xl">
          <View className="flex-row justify-between mb-2">
            <Text className="text-gray-600">Original Price :</Text>
            <Text className="font-medium">{originalPrice}CFA</Text>
          </View>
          <View className="flex-row justify-between mb-2">
            <Text className="text-gray-600">Join2Save Discount :</Text>
            <Text className="font-medium text-green-600">-{discountAmount}CFA</Text>
          </View>
          <View className="flex-row justify-between mb-4">
            <Text className="text-gray-600">Total :</Text>
            <Text className="font-medium">{total}CFA</Text>
          </View>
          <TouchableOpacity
          className={`py-3 rounded-full mt-2 mx-4 ${isTermsAccepted ? 'bg-black' : 'bg-gray-300'}`}
          disabled={!isTermsAccepted}
        >
          <Text className="text-white text-center text-lg font-medium">
            Pay & start Join2Save
          </Text>
        </TouchableOpacity>
        </View>

        {/* Pay Button */}
       
     
    </SafeAreaView>
  );
};

export default CheckoutScreen;