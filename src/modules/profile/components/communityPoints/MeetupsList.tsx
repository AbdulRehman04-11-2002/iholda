import { View, Text, Image } from 'react-native';
import React from 'react';
import { FlatList } from 'react-native';
import { text } from '../../../../theme/text';

const MeetupsList = () => {
  return (
    <FlatList
      data={[1, 2, 3, 4, 5, 6, 7, 8]}
      keyExtractor={(_, index) => index.toString()}
      contentContainerStyle={{ paddingBottom: 10 }}
      renderItem={({ item }) => (
        <View className="flex-row justify-between items-center rounded-xl mb-5">
          <View className="flex-row items-center gap-3">
            <Image
              source={require('../../../../../assets/images/CommentUserAvatar.png')}
              className="w-12 h-12 rounded-full"
            />
            <View>
              <Text className={`${text({ type: 'b18' })} font-[800] text-[#7a7a7a]`}>bayuga</Text>
            </View>
          </View>
          <View className="bg-[#f8f8f8] px-8 py-2 rounded-lg">
            <Text className={``}>+5CP</Text>
          </View>
        </View>
      )}
    />
  );
};

export default MeetupsList;
