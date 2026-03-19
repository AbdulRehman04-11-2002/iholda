import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { useStripe } from '@stripe/stripe-react-native';
import ArrowLeft from 'react-native-vector-icons/MaterialIcons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store/store';
import { setPaymentMethod } from '../../../store/shopping/checkoutslice';
import Screen from '../../../components/Screen';
import { userCommonInformationSelector } from '../../../store/auth/userSelectors';

const GIFT_RESTRICTED_PAYMENT_METHODS = ['cod', 'friend_pay'];

const PaymentMethodScreen = () => {
  const dispatch = useDispatch();
  const { isPlatformPaySupported } = useStripe();
  const { paymentMethod, selectedUserId } = useSelector((state: RootState) => state.checkout);
  const { id: currentUserId } = useSelector(userCommonInformationSelector);
  const [selectedMethod, setSelectedMethod] = useState(paymentMethod);
  const [applePaySupported, setApplePaySupported] = useState(false);
  const navigation = useNavigation();
  const isGiftCheckout =
    Boolean(selectedUserId) && Boolean(currentUserId) && selectedUserId !== currentUserId;
  const paymentMethods = [
    { id: 'cod', label: 'Cash on Delivery' },
    { id: 'friend_pay', label: 'Friend Pay' },
    { id: 'paystack', label: 'Paystack' },
    { id: 'korapay', label: 'Korapay' },
    { id: 'stripe', label: 'Stripe' },
    ...(Platform.OS === 'ios' && applePaySupported
      ? [{ id: 'apple_pay', label: 'Apple Pay' }]
      : []),
  ].filter(method => !isGiftCheckout || !GIFT_RESTRICTED_PAYMENT_METHODS.includes(method.id));

  useEffect(() => {
    setSelectedMethod(paymentMethod);
  }, [paymentMethod]);

  useEffect(() => {
    let mounted = true;

    const loadApplePaySupport = async () => {
      if (Platform.OS !== 'ios') {
        return;
      }

      try {
        const supported = await isPlatformPaySupported();
        if (mounted) {
          setApplePaySupported(supported);
        }
      } catch {
        if (mounted) {
          setApplePaySupported(false);
        }
      }
    };

    void loadApplePaySupport();

    return () => {
      mounted = false;
    };
  }, [isPlatformPaySupported]);

  useEffect(() => {
    if (!isGiftCheckout || !GIFT_RESTRICTED_PAYMENT_METHODS.includes(selectedMethod)) {
      return;
    }

    setSelectedMethod('');
    dispatch(setPaymentMethod(''));
  }, [dispatch, isGiftCheckout, selectedMethod]);

  return (
    <Screen background="white" statusBarStyle="dark-content">
      <View className="flex-1 bg-white">
        <View className="px-4 py-3 border-b border-gray-200 flex-row items-center w-full ">
          <TouchableOpacity
            onPress={() => {
              if (selectedMethod) {
                dispatch(setPaymentMethod(selectedMethod));
              }
              navigation.goBack();
            }}
            className="pr-4 flex-row items-center absolute left-4 z-10"
          >
            <ArrowLeft size={28} name="chevron-left" />
            <Text className="text-black text-[17px] mb-[1px] -ml-1">Back</Text>
          </TouchableOpacity>
          <Text className="text-[18px] font-medium flex-1 text-center">Payment method</Text>
        </View>

        <ScrollView className="flex-1 bg-gray-200">
          <View className="m-4 p-2 rounded-xl bg-white ">
            <Text className="text-sm text-gray-600 mb-4">Select payment method</Text>
            {isGiftCheckout ? (
              <Text className="text-sm text-gray-500 mb-4">
                Gift orders require online payment. Cash on Delivery and Friend Pay are unavailable.
              </Text>
            ) : null}

            {paymentMethods.map(method => (
              <TouchableOpacity
                key={method.id}
                className="mb-3 border border-gray-300 rounded-md p-4 flex-row justify-between items-center"
                onPress={() => {
                  setSelectedMethod(method.id);
                  dispatch(setPaymentMethod(method.id));
                  if (method.id === 'friend_pay') {
                    navigation.navigate('friend_pay');
                  } else {
                    navigation.goBack();
                  }
                }}
              >
                <Text className="text-base">{method.label}</Text>
                <View
                  className={`h-6 w-6 items-center justify-center rounded-full border ${
                    selectedMethod === method.id ? '' : 'border border-gray-400'
                  }`}
                >
                  <View
                    className={`${selectedMethod === method.id && `bg-black h-4 w-4 rounded-full`}`}
                  ></View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    </Screen>
  );
};

export default PaymentMethodScreen;
