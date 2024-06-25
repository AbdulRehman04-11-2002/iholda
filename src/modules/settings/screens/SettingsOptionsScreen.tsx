import { View, Text, Pressable, ScrollView, ActivityIndicator, Linking } from 'react-native';
import { SettingsHeader } from '../components/SettingsHeader';
import { CustomSettingOption } from '../components/CustomSettingOption';
import { ReferralGiftIcon } from '../../../../assets/referralGift';
import { useUserProfileActions } from '../hooks/useUserProfileActions';

export const SettingsOptionScreen = ({ navigation }: any) => {
  const { logout, isLoading } = useUserProfileActions();
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
      <SettingsHeader />
      <Pressable
        className="flex-row items-center bg-zinc-200 px-6 py-3 mx-6 mt-4 rounded-2xl"
        onPress={() => navigation.navigate('Referrals')}>
        <ReferralGiftIcon />
        <View className="ml-2">
          <Text className="text-base font-semibold">Invite friends</Text>
          <Text className="text-base font-semibold text-amber-500">and Get 25CP</Text>
        </View>
      </Pressable>
      <View className="px-8">
        <CustomSettingOption
          option="Edit profile"
          onPress={() => navigation.navigate('EditProfile')}
        />
        <CustomSettingOption option="Edit work profile" />
        <CustomSettingOption
          option="Link payment account"
          onPress={() => navigation.navigate('MobileMoney')}
        />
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
        }}>
        {isLoading ? (
          <ActivityIndicator animating={true} color={'red'} size={35} />
        ) : (
          <Text className="text-base text-red-600 font-semibold">Logout</Text>
        )}
      </Pressable>
    </ScrollView>
  );
};
