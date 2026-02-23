import React, { useMemo } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { toast } from 'sonner-native';
import { useSelector } from 'react-redux';
import CustomHeader from '../../../components/Header/CustomHeader';
import Screen from '../../../components/Screen';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { useLoadCountries } from '../../../hooks/useLoadContries';
import { getApiErrorMessage } from '../../../services/client/error';
import { useUpdateShopSettingsMutation } from '../../../services/settings/settings.mutation';
import { setUserInfo } from '../../../store/auth/userSlice';
import { userSelector } from '../../../store/auth/userSelectors';
import { setUser } from '../../../store/userDataSlice';
import { CountryCodeType } from '../../../types/AuthTypes';
import {
  DEFAULT_SHOP_SETTINGS,
  FEATURED_COUNTRIES,
  ShopSettingsPayload,
} from '../constants/shopSettings';

const SelectShopCountryScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { countries } = useLoadCountries();
  const userData: any = useSelector(userSelector)?.user;
  const updateShopSettingsMutation = useUpdateShopSettingsMutation();

  const selectedCountryName =
    userData?.shopSettings?.deliveryLocation ?? DEFAULT_SHOP_SETTINGS.deliveryLocation;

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

  const sortedCountries = useMemo(() => {
    const featuredLower = FEATURED_COUNTRIES.map(country => country.toLowerCase());
    const featured: CountryCodeType[] = FEATURED_COUNTRIES.map(name =>
      countries.find(country => country.name.toLowerCase() === name.toLowerCase())
    ).filter((country): country is CountryCodeType => Boolean(country));

    const rest: CountryCodeType[] = countries
      .filter(country => !featuredLower.includes(country.name.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));

    return [...featured, ...rest];
  }, [countries]);

  const handleSelectCountry = async (countryName: string) => {
    const payload: ShopSettingsPayload = {
      ...currentSettings,
      deliveryLocation: countryName,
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
    <Screen statusBarStyle="dark-content">
      <View className="px-3">
        <CustomHeader
          showBackIcon
          showBackText="Back"
          centerComponent={<Text className="text-[20px] font-semibold text-[#111111]">Select country</Text>}
          customTopHeight={8}
        />
      </View>
      <FlatList
        data={sortedCountries}
        keyExtractor={item => `${item.name}-${item.phone}`}
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isSelected =
            item.name.trim().toLowerCase() === selectedCountryName.trim().toLowerCase();
          return (
            <Pressable
              className="flex-row items-center justify-between px-4 py-3 mt-1 rounded-[6px]"
              style={{ backgroundColor: '#ECECEC' }}
              onPress={() => handleSelectCountry(item.name)}
              disabled={updateShopSettingsMutation.isPending}
            >
              <View className="flex-row items-center">
                <Text className="text-[24px] mr-3">{item.emoji}</Text>
                <Text className="text-[15px] text-[#1E1E1E]">{item.name}</Text>
              </View>
              {isSelected ? <Feather name="check" size={20} color="#111111" /> : null}
            </Pressable>
          );
        }}
      />
    </Screen>
  );
};

export default SelectShopCountryScreen;
