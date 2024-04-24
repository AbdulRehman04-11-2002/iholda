import { View, Text, ScrollView, FlatList, Pressable } from 'react-native';
import React from 'react';
import Entypo from 'react-native-vector-icons/Entypo';
import { text } from '../../../theme/text';
const IncreaseTreeHealth = ({ navigation }: any) => {
  return (
    <View className="flex-1 bg-white">
      <View className="pt-8 pb-3 px-5">
        <Entypo name="cross" size={30} color={'#000'} onPress={() => navigation.goBack()} />
      </View>
      <ScrollView className="flex-1">
        <View className="flex-1">
          <Text className={`${text({ type: 'b20' })} font-[600] text-[#6e6e6e] text-center`}>
            Tree Health
          </Text>
          <View className="mt-5 px-6">
            <FlatList
              data={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
              keyExtractor={(_, index) => index.toLocaleString()}
              renderItem={({ item, index }) => (
                <Pressable
                  className={`flex-row justify-between items-center bg-[#f1f1f2] px-4 py-4 mb-2 ${
                    index >= 5 ? 'rounded-full' : 'rounded-sm'
                  }`}>
                  <Text className={`${text({ type: 'r12' })} font-[500] text-[#6e6e6e]`}>
                    Meet each other and post moment
                  </Text>
                  <Text className={`${text({ type: 'r12' })} font-[500] text-[#6e6e6e]`}>
                    = +2/post
                  </Text>
                </Pressable>
              )}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default IncreaseTreeHealth;
