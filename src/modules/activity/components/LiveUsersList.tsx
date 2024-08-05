import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import { text } from '../../../theme/text';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { MomentsStackParamList } from '../../moments/MomentsStackNavigator';

const LiveUsersList = ({ onPress }: any) => {
  const { navigate }: any = useNavigation<NavigationProp<MomentsStackParamList>>();
  const users = [
    { id: '1', username: 'User 1', avatar: 'https://picsum.photos/200', screen: 'LiveScreen' },
    { id: '2', username: 'User 2', avatar: 'https://picsum.photos/200', screen: 'LiveScreen' },
    { id: '3', username: 'User 3', avatar: 'https://picsum.photos/200', screen: 'LiveScreen' },
    { id: '4', username: 'User 4', avatar: 'https://picsum.photos/200', screen: 'SellLiveScreen' },
    { id: '5', username: 'User 5', avatar: 'https://picsum.photos/200', screen: 'SellLiveScreen' },
    { id: '6', username: 'User 6', avatar: 'https://picsum.photos/200', screen: 'SellLiveScreen' },
  ];

  const renderItem = ({ item }: any) => (
    <View style={{ height: 120, paddingRight: 3, marginTop: 5 }}>
      <View
        className="rounded-full bg-red-600 absolute items-center"
        style={{
          alignSelf: 'center',
          marginTop: -5,
          zIndex: 10,
        }}>
        <Text
          style={{
            color: 'white',
            fontSize: 6,
            padding: 5,
          }}>
          Live
        </Text>
      </View>
      <TouchableOpacity
        onPress={() =>
          navigate('MomentsStackNav', {
            screen: item?.screen,
            params: { isViewer: true },
          })
        }
        className="rounded-full border-[3px] border-red-600 bg-gray-400">
        <View className="rounded-full border-[2px] border-white justify-center items-center">
          <Image source={{ uri: item?.avatars }} className="w-12 h-12 rounded-full" />
        </View>
      </TouchableOpacity>
      <Text className={text({ type: 'r12', class: 'pt-1 mr-1.5' })}>username</Text>
    </View>
  );

  return (
    <FlatList
      horizontal
      data={users}
      renderItem={renderItem}
      style={styles.container}
      keyExtractor={item => item.id}
      showsHorizontalScrollIndicator={false}
    />
  );
};

export default LiveUsersList;

const styles = StyleSheet.create({
  container: {
    alignContent: 'center',
    paddingVertical: 10,
  },
  avatar: {
    height: 50,
    width: 50,
    borderRadius: 100,
  },
  username: {},
});
