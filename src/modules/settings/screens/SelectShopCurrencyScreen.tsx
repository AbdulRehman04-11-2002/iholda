import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { toast } from 'sonner-native';
import { useSelector } from 'react-redux';
import CustomHeader from '../../../components/Header/CustomHeader';
import Screen from '../../../components/Screen';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { getApiErrorMessage } from '../../../services/client/error';
import { useUpdateShopSettingsMutation } from '../../../services/settings/settings.mutation';
import { setUserInfo } from '../../../store/auth/userSlice';
import { fetchUsdRate } from '../../../store/currency/currencySlice';
import { userSelector } from '../../../store/auth/userSelectors';
import { setUser } from '../../../store/userDataSlice';
import {
  DEFAULT_SHOP_SETTINGS,
  SHOP_CURRENCY_OPTIONS,
  ShopSettingsPayload,
} from '../constants/shopSettings';

const SelectShopCurrencyScreen = ({ navigation }: any) => {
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

  const selectedCurrencyCode = currentSettings.currency.toUpperCase();

  const handleSelectCurrency = async (currencyCode: string) => {
    const payload: ShopSettingsPayload = {
      ...currentSettings,
      currency: currencyCode,
    };

    try {
      const result = await updateShopSettingsMutation.mutateAsync(payload);
      if (result?.user) {
        dispatch(setUserInfo({ ...result.user }));
        dispatch(setUser({ ...result.user }));
      }
      dispatch(
        fetchUsdRate({
          toCurrency: currencyCode,
          force: true,
        })
      );
      toast.success(result.message);
      navigation.goBack();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Screen statusBarStyle="dark-content">
      <View className="px-3">
        <CustomHeader
          showBackIcon
          showBackText="Back"
          centerComponent={<Text className="text-[20px] font-semibold text-[#111111]">Currency</Text>}
          customTopHeight={8}
        />
      </View>
      <View className="px-3 mt-3">
        {SHOP_CURRENCY_OPTIONS.map(option => {
          const isSelected = option.code === selectedCurrencyCode;
          return (
            <Pressable
              key={option.code}
              className="flex-row items-center justify-between px-7 py-4 mt-2 rounded-[6px]"
              style={{ backgroundColor: '#ECECEC' }}
              onPress={() => handleSelectCurrency(option.code)}
              disabled={updateShopSettingsMutation.isPending}
            >
              <Text className="text-[16px] text-[#101010]">{option.label}</Text>
              {isSelected ? <Feather name="check" size={26} color="#111111" /> : null}
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
};

export default SelectShopCurrencyScreen;
