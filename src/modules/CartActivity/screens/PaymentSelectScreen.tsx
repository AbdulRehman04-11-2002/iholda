import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, BackHandler } from 'react-native';
import ArrowLeft from 'react-native-vector-icons/MaterialIcons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store/store';
import { setPaymentMethod } from '../../../store/shopping/checkoutslice';
const PaymentMethodScreen = () => {
  const dispatch = useDispatch();
  const { 
      paymentMethod, 
    } = useSelector((state: RootState) => state.checkout);
  const [selectedMethod, setSelectedMethod] = useState(paymentMethod);
  const navigation = useNavigation();
  const paymentMethods = [
    { id: 'apple_pay', label: 'Apple pay' },
    { id: 'visa_master_card', label: 'Visa/Mastercard (Stripe)' },
    { id: 'bank_card', label: 'Bank Cards (Paystack)' },
    { id: 'mobile_money', label: 'Mobile money' },
    { id: 'friend_pay', label: 'Friend Pay' },
    { id: 'cod', label: 'Cash on Delivery' },
  ];

  useFocusEffect(
    useCallback(() => {
      const handleBackPress = () => {
        const paymentMethod = selectedMethod;
        dispatch(setPaymentMethod(selectedMethod));
        navigation.navigate('CheckoutScreen', { paymentMethod });
        return true; // Prevents default back behavior
      };

      // Add event listener for hardware back button
      BackHandler.addEventListener('hardwareBackPress', handleBackPress);

      // Clean up event listener on unmount
      return () => {
        BackHandler.removeEventListener('hardwareBackPress', handleBackPress);
      };
    }, [navigation, selectedMethod])
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-4 py-3 border-b border-gray-200 flex-row items-center w-full ">
        <TouchableOpacity onPress={() => {
            const paymentMethod = selectedMethod;
            navigation.navigate('CheckoutScreen', { paymentMethod });
                                          }} className="pr-4 flex-row items-center absolute left-4 z-10">
          <ArrowLeft size={28} name="chevron-left" />
          <Text className='text-black text-[17px] mb-[1px] -ml-1'>Back</Text>
        </TouchableOpacity>
        <Text className="text-[18px] font-medium flex-1 text-center">Payment method</Text>
      </View>

      <ScrollView className="flex-1 bg-gray-200">
        <View className="m-4 p-2  mt-14 rounded-xl bg-white ">
          <Text className="text-sm text-gray-600 mb-4">Select payment method</Text>

          {paymentMethods.map(method => (
            <TouchableOpacity
              key={method.id}
              className="mb-3 border border-gray-300 rounded-md p-4 flex-row justify-between items-center"
              onPress={() => {
                setSelectedMethod(method.id);
                dispatch(setPaymentMethod(method.id));
                // Only navigate if it's "friend_pay" or other screens that need navigation
                if (method.id === 'friend_pay') {
                  navigation.navigate('friend_pay');
                } else {
                  // For other methods, just update the state without navigating away
                }
              }}>
              <Text className="text-base">{method.label}</Text>
              <View
                className={`h-6 w-6 items-center justify-center rounded-full border ${
                  selectedMethod === method.id ? '' : 'border border-gray-400'
                }`}>
                <View
                  className={`${
                    selectedMethod === method.id && `bg-black h-4 w-4 rounded-full`
                  }`}></View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PaymentMethodScreen;
