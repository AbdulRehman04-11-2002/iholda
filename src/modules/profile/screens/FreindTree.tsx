import { View, Text, Pressable } from 'react-native';
import React from 'react';
import FreindTreeHeader from '../components/friendTree/FreindTreeHeader';
import { text } from '../../../theme/text';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Screen from '../../../components/Screen';

const FreindTree = ({ navigation, route }: any) => {
  const { otherUser } = route?.params;
  return (
    <Screen>
      <FreindTreeHeader label="Friend Tree" navigationBoolean={true} />
      <View className="flex-1">
        <View className="mt-20 px-8 items-center">
          <Text className={`${text({ type: 'b26' })} text-black font-black`}>All Done!!</Text>
          <View className="mt-16 bg-green-500 p-5 rounded-full">
            <FontAwesome5 name="check" size={30} color={'white'} />
          </View>
          <Text className={`${text({ type: 'r14' })} mt-8 text-black text-center`}>
            Friend tree seed have been sent to {otherUser?.userName}
          </Text>
        </View>
        <View className="flex-1 justify-end mb-20 px-8 items-center gap-6">
          <Text className={`${text({ type: 'r13' })} text-center text-[#9d9a9a]`}>
            Once they accept and plant it, your tree will start growing and you can monitor it
            together.
          </Text>
          <Pressable
            className="bg-black px-12 py-3 rounded-full"
            onPress={() => navigation.navigate('FeedStack')}>
            <Text className={`${text({ type: 'r12' })} font-black text-white`}> Close</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
};

export default FreindTree;
