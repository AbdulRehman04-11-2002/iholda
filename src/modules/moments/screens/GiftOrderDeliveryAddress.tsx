import React from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyFooter } from '../../../components/keyboard';
import CustomHeader from '../../../components/Header/CustomHeader';
import Screen from '../../../components/Screen';

const BORDER_COLOR = '#C9C9C9';
const BACKGROUND = '#FFFFFF';

const GiftOrderDeliveryAddress = ({ navigation, route }: any) => {
  const orderId = route.params?.orderId;
  const initialForm = route.params?.initialForm;

  const [addressLine1, setAddressLine1] = React.useState(initialForm?.addressLine1 ?? '');
  const [postalCode, setPostalCode] = React.useState(initialForm?.postalCode ?? '');
  const [city, setCity] = React.useState(initialForm?.city ?? '');
  const [phoneNumber, setPhoneNumber] = React.useState(initialForm?.phoneNumber ?? '');
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const clearFieldError = (field: string) => {
    setErrors(previous => {
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const validateForm = () => {
    const next: Record<string, string> = {};

    if (!addressLine1.trim()) next.addressLine1 = 'Address line 1 is required';
    if (!city.trim()) next.city = 'Town/City is required';

    const trimmedPhone = phoneNumber.trim().replace(/\s/g, '');
    if (!trimmedPhone) {
      next.phoneNumber = 'Phone number is required';
    } else if (!/^\+?[\d\s-]{7,20}$/.test(phoneNumber.trim())) {
      next.phoneNumber = 'Enter a valid phone number';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleConfirmDelivery = () => {
    if (!validateForm()) return;

    const deliveryAddress = [addressLine1.trim(), postalCode.trim(), city.trim()]
      .filter(Boolean)
      .join(', ');

    navigation.navigate({
      name: 'GiftOrderDetails',
      params: {
        orderId,
        selectedDelivery: 'home',
        deliveryAddress,
        deliveryForm: {
          addressLine1,
          postalCode,
          city,
          phoneNumber,
        },
      },
      merge: true,
    } as never);
  };

  return (
    <Screen background={BACKGROUND} statusBarStyle="dark-content">
      <View className="flex-1 bg-white">
        <View className="border-b border-[#E5E5E5] px-4 pb-3 pt-3">
          <CustomHeader
            showBackIcon
            showBackText="Back"
            centerComponent={
              <Text className="text-[16px] font-semibold text-black">Delivery address</Text>
            }
          />
        </View>

        <KeyboardAwareScrollView className="flex-1" keyboardShouldPersistTaps="handled">
          <View className="px-6 pb-10 pt-10">
            <View className="mb-6">
              <Text className="mb-2 text-[15px] text-[#2B2B2B]">Address line 1</Text>
              <TextInput
                value={addressLine1}
                onChangeText={value => {
                  setAddressLine1(value);
                  clearFieldError('addressLine1');
                }}
                placeholder="29 abc street"
                placeholderTextColor="#A2A2A2"
                className="rounded-[12px] border px-4 py-4 text-[15px] text-black"
                style={{ borderColor: errors.addressLine1 ? '#DC2626' : BORDER_COLOR }}
              />
              {errors.addressLine1 ? (
                <Text className="mt-1 text-[12px] text-[#DC2626]">{errors.addressLine1}</Text>
              ) : null}
            </View>

            <View className="mb-6">
              <Text className="mb-2 text-[15px] text-[#2B2B2B]">Postal code/PO.box</Text>
              <TextInput
                value={postalCode}
                onChangeText={setPostalCode}
                placeholder="input"
                placeholderTextColor="#A2A2A2"
                className="rounded-[12px] border px-4 py-4 text-[15px] text-black"
                style={{ borderColor: BORDER_COLOR }}
              />
            </View>

            <View className="mb-6">
              <Text className="mb-2 text-[15px] text-[#2B2B2B]">
                Town/City <Text className="text-[#EF4444]">*</Text>
              </Text>
              <TextInput
                value={city}
                onChangeText={value => {
                  setCity(value);
                  clearFieldError('city');
                }}
                placeholder="input"
                placeholderTextColor="#A2A2A2"
                className="rounded-[12px] border px-4 py-4 text-[15px] text-black"
                style={{ borderColor: errors.city ? '#DC2626' : BORDER_COLOR }}
              />
              {errors.city ? (
                <Text className="mt-1 text-[12px] text-[#DC2626]">{errors.city}</Text>
              ) : null}
            </View>

            <View>
              <Text className="mb-2 text-[15px] text-[#2B2B2B]">
                Phone number<Text className="text-[#EF4444]">*</Text>
              </Text>
              <TextInput
                value={phoneNumber}
                onChangeText={value => {
                  setPhoneNumber(value);
                  clearFieldError('phoneNumber');
                }}
                placeholder="+44 767497998"
                placeholderTextColor="#A2A2A2"
                keyboardType="phone-pad"
                className="rounded-[12px] border px-4 py-4 text-[15px] text-black"
                style={{ borderColor: errors.phoneNumber ? '#DC2626' : BORDER_COLOR }}
              />
              {errors.phoneNumber ? (
                <Text className="mt-1 text-[12px] text-[#DC2626]">{errors.phoneNumber}</Text>
              ) : null}
            </View>
          </View>
        </KeyboardAwareScrollView>

        <KeyboardStickyFooter>
          <View className="border-t border-[#E5E5E5] bg-white px-6 pb-6 pt-5">
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleConfirmDelivery}
              className="rounded-full bg-[#6E6E6E] py-4"
            >
              <Text className="text-center text-[15px] font-semibold text-white">
                Confirm delivery
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardStickyFooter>
      </View>
    </Screen>
  );
};

export default GiftOrderDeliveryAddress;
