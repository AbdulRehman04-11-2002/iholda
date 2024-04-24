import { View, Text, ScrollView, FlatList, Pressable } from 'react-native';
import React from 'react';
import Entypo from 'react-native-vector-icons/Entypo';
import { text } from '../../../theme/text';
const TreeProductionLevelHealth = ({ navigation }: any) => {
  const [list, setList] = React.useState<number>();

  const handleList = (index: number) => {
    setList(index);
  };
  return (
    <View className="flex-1 bg-[#3b3b3b]">
      <View className="pt-8 pb-3 px-5">
        <Entypo name="cross" size={30} color={'#fff'} onPress={() => navigation.goBack()} />
      </View>
      <ScrollView className="flex-1">
        <View className="flex-1">
          <Text className={`${text({ type: 'b20' })} font-[600] text-white text-center`}>
            Tree Level
          </Text>
          <View className="mt-5 px-6">
            <View className="flex-row justify-between items-center bg-[#4e4e4e] px-4 py-4 rounded-full">
              <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>Level</Text>
              <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>Tree Health</Text>
              <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>Production</Text>
            </View>
            <View className="mt-5">
              <FlatList
                data={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
                keyExtractor={(_, index) => index.toLocaleString()}
                renderItem={({ item, index }) => (
                  <Pressable
                    onPress={() => handleList(index)}
                    className={`flex-row justify-between items-center ${
                      index === list ? 'bg-[#7a6728]' : 'bg-[#4e4e4e]'
                    } px-4 py-4 mb-2 rounded-full`}>
                    <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>Level</Text>
                    <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>
                      Tree Health
                    </Text>
                    <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>
                      Production
                    </Text>
                  </Pressable>
                )}
              />
            </View>
          </View>

          <View className="px-2 mt-4 items-center">
            <Text className={`${text({ type: 'b12' })} font-[600] text-white text-center`}>
              Tree production is determined by the health of your friend tree. Tab below to see how
              to improve your tree health.
            </Text>
            <Pressable
              onPress={() => navigation.navigate('IncreaseTreeHealth')}
              className="bg-[#ff0000] items-center w-1/2 py-3 px-8 rounded-full my-3">
              <Text className={`${text({ type: 'b16' })} text-white font-black`}>Learn More</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default TreeProductionLevelHealth;
