import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import Entypo from 'react-native-vector-icons/Entypo';
import { useSelector } from 'react-redux';
import CustomHeader from '../../../components/Header/CustomHeader';
import Screen from '../../../components/Screen';
import { useLoadCountries } from '../../../hooks/useLoadContries';
import { userSelector } from '../../../store/auth/userSelectors';
import { DEFAULT_SHOP_SETTINGS } from '../constants/shopSettings';

const SettingRow = ({
  label,
  value,
  onPress,
  rightNode,
}: {
  label: string;
  value?: string;
  onPress: () => void;
  rightNode?: React.ReactNode;
}) => (
  <Pressable
    className="flex-row items-center justify-between py-4"
    style={{ borderBottomWidth: 0.4, borderColor: '#D4D4D8' }}
    onPress={onPress}
  >
    <Text className="text-[16px] text-[#111111]">{label}</Text>
    <View className="flex-row items-center">
      {rightNode ?? <Text className="text-[13px] text-[#71717A]">{value}</Text>}
      <Entypo name="chevron-small-right" size={22} color="#8A8A8E" />
    </View>
  </Pressable>
);

const ShopSettingsScreen = ({ navigation }: any) => {
  const userData: any = useSelector(userSelector)?.user;
  const { countries } = useLoadCountries();

  const shopSettings = useMemo(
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

  const selectedCountry = useMemo(
    () =>
      countries.find(
        country =>
          country.name.trim().toLowerCase() === shopSettings.deliveryLocation.trim().toLowerCase()
      ),
    [countries, shopSettings.deliveryLocation]
  );

  return (
    <Screen statusBarStyle="dark-content">
      <View className="px-3">
        <CustomHeader
          showBackIcon
          showBackText="Back"
          centerComponent={<Text className="text-[20px] font-semibold text-[#111111]">Shop setting</Text>}
          customTopHeight={8}
        />
        <View className="mx-3 mt-4">
          <SettingRow
            label="Delivery location"
            onPress={() => navigation.navigate('SelectShopCountry')}
            rightNode={
              <Text className="mr-2 text-[18px]">{selectedCountry?.emoji ?? '--'}</Text>
            }
          />
          <SettingRow
            label="Currency"
            value={shopSettings.currency}
            onPress={() => navigation.navigate('SelectShopCurrency')}
          />
          <SettingRow
            label="Payment requests"
            value={shopSettings.paymentRequest}
            onPress={() => navigation.navigate('ShopPaymentRequest')}
          />
        </View>
      </View>
    </Screen>
  );
};

export default ShopSettingsScreen;
