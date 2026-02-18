import { View, Text, BackHandler } from 'react-native';
import CustomHeader from '../../../components/Header/CustomHeader';
import { CustomReferenceButton } from '../../requestReference/components/CustomReferenceButton';
import { CommonActions } from '@react-navigation/native';
import Screen from '../../../components/Screen';

export const AccountDeactivatedScreen = ({ navigation }: any) => {
  return (
    <Screen statusBarStyle="dark-content"><View className="flex-1 bg-white px-6 py-3">
      <View className="pb-6">
        <CustomHeader title="Account deactivated" extraTitleStyles={{ fontWeight: 'bold' }} />
      </View>
      <View className="flex-1 justify-between">
        <View className="bg-[#ededec] p-6 rounded-lg">
          <Text className="text-left text-[14px] mb-5 text-black font-Regular">
            Your account has been successfully deactivated. Your profile will be hidden, and you
            won't receive notifications until you decide to reactivate your account.
          </Text>
          <Text className="text-left text-[14px] text-[#fe832e] font-Regular">
            You can reactivate your account at anytime by logging in using your login details.
          </Text>
        </View>
        <View className="w-full items-center py-10">
          <CustomReferenceButton
            title="Login"
            customContainerClass={'w-[66%] py-2 bg-black'}
            extraStyles={{ borderWidth: 0, borderColor: 'none' }}
            customTextClass={'text-base text-white text-center'}
            onPress={() => {
              navigation.dispatch(
                CommonActions.reset({
                  index: 1,
                  routes: [{ name: 'Auth' }],
                })
              );
            }}
          />
          <CustomReferenceButton
            title="Close"
            customContainerClass={'w-[66%] py-2 mt-4'}
            extraStyles={{ borderWidth: 1.3, borderColor: 'black' }}
            customTextClass={'text-base text-center'}
            onPress={() => BackHandler.exitApp()}
          />
        </View>
      </View>
    </View></Screen>
  );
};
