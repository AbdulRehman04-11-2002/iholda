import { View, Text, Pressable, ScrollView, ActivityIndicator, Linking } from 'react-native';
import { SettingsHeader } from '../components/SettingsHeader';
import { CustomSettingOption } from '../components/CustomSettingOption';
import { ReferralGiftIcon } from '../../../../assets/referralGift';
import { useUserProfileActions } from '../hooks/useUserProfileActions';
import React from 'react';
import BusinessCardModal from '../components/BusinessCardModal';
import { userSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';
import Screen from '../../../components/Screen';
import Entypo from 'react-native-vector-icons/Entypo';
import { useLoadCountries } from '../../../hooks/useLoadContries';
import { DEFAULT_SHOP_SETTINGS } from '../constants/shopSettings';

export const SettingsOptionScreen = ({ navigation }: any) => {
  const { logout, isLoading } = useUserProfileActions();
  const { user } = useSelector(userSelector);
  const { countries } = useLoadCountries();
  const [businessCardModal, setBusinessCardModal] = React.useState(false);
  const onClickStrartTrial = () => {
    navigation.navigate('StartFreeTrial');
    setBusinessCardModal(false);
  };

  const shopSettings = React.useMemo(
    () => ({
      deliveryLocation: user?.shopSettings?.deliveryLocation ?? DEFAULT_SHOP_SETTINGS.deliveryLocation,
      currency: user?.shopSettings?.currency ?? DEFAULT_SHOP_SETTINGS.currency,
    }),
    [user?.shopSettings?.currency, user?.shopSettings?.deliveryLocation]
  );

  const selectedCountry = React.useMemo(
    () =>
      countries.find(
        country =>
          country.name.trim().toLowerCase() === shopSettings.deliveryLocation.trim().toLowerCase()
      ),
    [countries, shopSettings.deliveryLocation]
  );

  return (
    <Screen statusBarStyle="dark-content" background="#389DD6">
      <ScrollView
        showsVerticalScrollIndicator={false}
        className="bg-white"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <SettingsHeader />
        <Pressable
          className="flex-row items-center bg-zinc-200 px-6 py-3 mx-6 mt-4 rounded-2xl"
          onPress={() => navigation.navigate('Referrals')}
        >
          <ReferralGiftIcon />
          <View className="ml-2">
            <Text className="text-base font-semibold">Invite friends</Text>
            <Text className="text-base font-semibold text-amber-500">and Get 25CP</Text>
          </View>
        </Pressable>
        <View className="px-8">
          <Pressable
            className="flex-row justify-between items-center py-4"
            style={{ borderBottomWidth: 0.2, borderColor: 'gray' }}
            onPress={() => navigation.navigate('ShopSetting')}
          >
            <Text className="text-black text-md font-semibold">Shopping settings</Text>
            <View className="flex-row items-center">
              <Text className="mr-1 text-[20px]">{selectedCountry?.emoji ?? '--'}</Text>
              <Text className="text-[17px] text-[#111111]">{shopSettings.currency}</Text>
              <Entypo name="chevron-small-right" size={25} color="gray" />
            </View>
          </Pressable>
          <CustomSettingOption
            option="Edit profile"
            onPress={() => navigation.navigate('EditProfile')}
          />
          <CustomSettingOption
            option="Local Creator"
            onPress={() =>
              navigation.navigate(
                user?.isLocalCreator !== 'verified' ? 'LocalCreatorScreen' : 'CreatorEarningSummary'
              )
            }
          />
          <CustomSettingOption option="Balance" onPress={() => navigation.navigate('Earning')} />
          <CustomSettingOption option="Link business" onPress={() => setBusinessCardModal(true)} />
          <CustomSettingOption option="Edit work profile" />
          {/* <CustomSettingOption
          option="Link payment account"
          onPress={() => navigation.navigate('MobileMoney')}
        /> */}
          <CustomSettingOption
            option="Manage account"
            onPress={() => navigation.navigate('ManageAccount')}
          />
          <CustomSettingOption
            option="Get help"
            onPress={() => Linking.openURL('https://wa.me/447543895357')}
          />
          {/* <CustomSettingOption option="Tutorials" 
        // onPress={() => navigation.navigate('Tutorial')} 
        /> */}
          <CustomSettingOption
            option="Language (En)"
            // onPress={() => navigation.navigate('Language')}
          />
        </View>

        <Pressable
          className="items-center mt-10 mb-12"
          onPress={() => {
            !isLoading && logout();
          }}
        >
          {isLoading ? (
            <ActivityIndicator animating={true} color={'red'} size={35} />
          ) : (
            <Text className="text-base text-red-600 font-semibold">Logout</Text>
          )}
        </Pressable>
        <BusinessCardModal
          onpress2={() => setBusinessCardModal(false)}
          onpress={onClickStrartTrial}
          visible={businessCardModal}
          onClose={() => setBusinessCardModal(false)}
          title="Notice!"
          desc="You need to have a premium account to be able to link a business to your profile."
          btnText1="CANCEL"
          btnText2="SEE PLANS"
        />
      </ScrollView>
    </Screen>
  );
};
