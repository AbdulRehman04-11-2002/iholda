import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { toast } from 'sonner-native';
import { useSelector } from 'react-redux';
import Screen from '../../../components/Screen';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { getApiErrorMessage } from '../../../services/client/error';
import { useUpdateShopSettingsMutation } from '../../../services/settings/settings.mutation';
import { setUserInfo } from '../../../store/auth/userSlice';
import { userSelector } from '../../../store/auth/userSelectors';
import { setUser } from '../../../store/userDataSlice';
import {
  DEFAULT_SHOP_SETTINGS,
  PAYMENT_REQUEST_OPTIONS,
  ShopSettingsPayload,
} from '../constants/shopSettings';

const ShopPaymentRequestScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const userData: any = useSelector(userSelector)?.user;
  const updateShopSettingsMutation = useUpdateShopSettingsMutation();

  const currentSettings = useMemo(
    () => ({
      deliveryLocation:
        userData?.shopSettings?.deliveryLocation ?? DEFAULT_SHOP_SETTINGS.deliveryLocation,
      currency: userData?.shopSettings?.currency ?? DEFAULT_SHOP_SETTINGS.currency,
      paymentRequest: userData?.shopSettings?.paymentRequest ?? DEFAULT_SHOP_SETTINGS.paymentRequest,
    }),
    [
      userData?.shopSettings?.currency,
      userData?.shopSettings?.deliveryLocation,
      userData?.shopSettings?.paymentRequest,
    ]
  );

  const handleSelectPaymentRequest = async (paymentRequest: string) => {
    const payload: ShopSettingsPayload = {
      ...currentSettings,
      paymentRequest,
    };

    try {
      const result = await updateShopSettingsMutation.mutateAsync(payload);
      if (result?.user) {
        dispatch(setUserInfo({ ...result.user }));
        dispatch(setUser({ ...result.user }));
      }
      toast.success(result.message);
      navigation.goBack();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Screen statusBarStyle="dark-content" background="#F2F2F2">
      <Pressable className="flex-1 items-center justify-center px-3" onPress={() => navigation.goBack()}>
        <Pressable
          className="w-full rounded-[3px] px-3 py-6"
          style={{ backgroundColor: '#FFFFFF' }}
          onPress={event => event.stopPropagation()}
        >
          <Text className="text-center text-[16px] text-[#7A7A7A]">Select option</Text>
          <Text className="text-center text-[13px] text-[#7A7A7A] mt-1 mb-3">
            Select who can send you a payment request
          </Text>
          {PAYMENT_REQUEST_OPTIONS.map(option => {
            const isSelected = option === currentSettings.paymentRequest;
            return (
              <Pressable
                key={option}
                className="flex-row items-center justify-between px-8 py-4 mt-2"
                style={{ backgroundColor: '#ECECEC' }}
                onPress={() => handleSelectPaymentRequest(option)}
                disabled={updateShopSettingsMutation.isPending}
              >
                <Text className="text-[16px] text-[#111111]">{option}</Text>
                {isSelected ? <Feather name="check" size={26} color="#111111" /> : null}
              </Pressable>
            );
          })}
        </Pressable>
      </Pressable>
    </Screen>
  );
};

export default ShopPaymentRequestScreen;
