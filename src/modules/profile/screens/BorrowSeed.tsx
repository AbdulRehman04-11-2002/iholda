import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { text } from '../../../theme/text';
import FreindTreeHeader from '../components/friendTree/FreindTreeHeader';
import Toast from 'react-native-toast-message';
import Screen from '../../../components/Screen';
import { useBorrowSeedMutation } from '../../../api/profile/profile.mutation';
import { getApiErrorMessage } from '../../../api/client/error';

const BorrowSeed = ({ navigation, route }: any) => {
  const { otherUser } = route?.params;
  const borrowSeedMutation = useBorrowSeedMutation();
  const handleProceed = async () => {
    try {
      console.log('res');
      const response: any = await borrowSeedMutation.mutateAsync(otherUser?._id);
      if (response?.statusCode === 200) {
        navigation.navigate('FreindTree', {
          otherUser,
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: getApiErrorMessage(error, 'Something went wrong.'),
      });
    }
  };
  return (
    <Screen>
      <FreindTreeHeader label="Seeds" anotherLabel={true} />
      <View className="flex-1">
        <View className="mt-5 px-8 items-center">
          <View className="bg-[#f2f2f2] w-full h-[250px] rounded-lg justify-center items-center">
            <Image source={require('../../../../assets/images/Seed.png')} />
          </View>
          <Text className={`${text({ type: 'r14' })} mt-2 mb-5 text-black`}>Apple seed</Text>
          <Pressable className="border px-10 py-2 rounded-lg">
            <Text className={`${text({ type: 'l20' })} text-black`}>
              Price:100<Text className="font-black">CP</Text>
            </Text>
          </Pressable>
        </View>

        <View className="flex-1 justify-end mb-20 px-8 items-center gap-3">
          <Text className={`${text({ type: 'r10' })} text-center`}>
            To borrow this seed, both you and {otherUser?.userName} will need to deposit 50cp each
            and this will be refunded into your accounts when you meet each other.
          </Text>
          <Pressable className="bg-[#117025] px-10 py-3 rounded-full" onPress={handleProceed}>
            <Text className={`${text({ type: 'r12' })} font-black text-white`}>
              {' '}
              Accept and proceed
            </Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
};

export default BorrowSeed;
