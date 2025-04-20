import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import React from 'react';
import { FlatList, Image, Text, TextInput, TouchableOpacity, View, ViewStyle } from 'react-native';

interface User {
  userName: string;
  imageUri: string;
  following: boolean;
}

interface Props {
  users: User[];
  onFollow: (userName: string) => void;
  selected?: boolean;
  style?: ViewStyle;
}

const ShareUserList = ({ users, onFollow, selected, style }: Props) => {
  const renderItem = ({ item }: { item: User }) => (
    <TouchableOpacity className="flex-row items-center justify-between h-16 my-1 bg-[#f9f9f9] mx-4 rounded-lg">
      <View className="flex-row items-center">
        <View
          style={[
            {
              height: 24,
              width: 24,
              borderRadius: 12,
              borderWidth: 2,
              borderColor: '#000',
              alignItems: 'center',
              justifyContent: 'center',
              marginHorizontal: 10,
            },
            style,
          ]}>
          {selected ? (
            <View
              style={{
                height: 12,
                width: 12,
                borderRadius: 6,
                backgroundColor: '#000',
              }}
            />
          ) : null}
        </View>
        <Image source={{ uri: item.imageUri }} className="w-10 h-10 rounded-full" />
        <Text className="ml-3 text-base font-bold text-[#565657]">{item.userName}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View className="bg-white rounded-t-xl flex-1">
      <TextInput
        placeholder="Search user"
        className="text-base text-black bg-[#f3f2f2] m-4 px-4 h-10 rounded-3xl"
        placeholderTextColor="gray"
      />
      <BottomSheetFlatList
        data={users}
        renderItem={renderItem}
        keyExtractor={(item, index) => `user_${index}`}
        style={{ flex: 1 }}
      />
    </View>
  );
};

export default ShareUserList;
