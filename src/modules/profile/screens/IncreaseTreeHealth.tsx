import { View, Text, ScrollView, FlatList, Pressable } from 'react-native';
import React from 'react';
import Entypo from 'react-native-vector-icons/Entypo';
import { text } from '../../../theme/text';
import Screen from '../../../components/Screen';

const IncreaseTreeHealth = ({ navigation }: any) => {
  const data = [
    { activity: 'Like each other post', points: '2/post' },
    { activity: 'Comment on each other post', points: '5/post' },
    { activity: 'Meet each other and post moment', points: '20/moment (Max 1/day)' },
    { activity: 'Quiz together', points: '30/quiz/day' },
    { activity: "Share each other's post", points: '5/post shared' },
    { activity: 'Go live together', points: '5/min live (max 100/day)' },
    { activity: "Save each other's post", points: '2/post' },
    { activity: 'Rescue plastic together', points: '1/plastic' },
    { activity: 'Slide into each other daily', points: '5/day(2 way)' },
    { activity: 'Visit a restaurant together', points: '100/day' },
  ];

  return (
    <Screen>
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
              data={data}
              keyExtractor={(_, index) => index.toString()}
              renderItem={({ item, index }) => {
                const pointsParts = item.points.split(' (');
                return (
                  <Pressable
                    className={`flex-row justify-between items-center bg-[#f1f1f2] px-4 py-4 mb-2 ${
                      index >= 5 ? 'rounded-full' : 'rounded-sm'
                    }`}>
                    <Text className={`${text({ type: 'r12' })} font-[500] text-[#6e6e6e]`}>
                      {item.activity}
                    </Text>
                    <Text className={`${text({ type: 'r12' })} font-[500] text-[#6e6e6e]`}>
                      = +{pointsParts[0]}
                      {pointsParts[1] && (
                        <Text className="text-[10px]">{' (' + pointsParts[1]}</Text>
                      )}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
};

export default IncreaseTreeHealth;
