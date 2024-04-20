import { View, Text, FlatList, Image } from 'react-native';
import React from 'react';
import { text } from '../../../../theme/text';

const PlasticRescueList = () => {
  return (
    <FlatList
      data={[1, 2, 3, 4, 5, 6]}
      keyExtractor={(_, index) => index.toString()}
      contentContainerStyle={{ paddingBottom: 10 }}
      renderItem={({ item }) => (
        <View className="flex-row justify-between items-center bg-[#f8f8f8] px-5 py-3 rounded-xl mb-2">
          <View className="flex-row items-center gap-2">
            <Image
              source={require('../../../../../assets/images/CommentUserAvatar.png')}
              className="w-12 h-12 rounded-full"
            />
            <View>
              <Text></Text>
              <Text className="text-[#7a7a7a]">13/10/2023</Text>
            </View>
          </View>
          <View className="flex-row items-center">
            <Text className={`${text({ type: 'b20' })} text-[#7a7a7a]`}>50X</Text>
            <Image
              source={require('../../../../../assets/images/bottle.png')}
              className="w-12 h-12"
              resizeMode="contain"
            />
          </View>
        </View>
      )}
    />
  );
};

export default PlasticRescueList;
