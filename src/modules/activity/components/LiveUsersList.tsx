import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import { text } from '../../../theme/text';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { MomentsStackParamList } from '../../moments/MomentsStackNavigator';
import { getImageLink } from '../../moments/helpers/imageHelpers';

interface ownProps {
  onpress: any;
  data: any;
}

const LiveUsersList = ({ onpress, data }: ownProps) => {
  const renderItem: React.FC<{ item: any }> = ({ item }) => {
    return (
      <View style={{ height: 130, paddingRight: 3, marginTop: 5, marginBottom: 8 }}>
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

        {/* Image and Touchable in isolated View to prevent stretching */}
        <View style={{ justifyContent: 'center', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={() => onpress(item?.channelName)}
            className="rounded-full border-[3px] border-red-600">
            <View className="rounded-full border-[2px] border-white justify-center items-center">
              <Image
                source={{ uri: getImageLink(item?.createdBy?.photo?.mediaId) }}
                className="w-12 h-12 rounded-full"
              />
            </View>
          </TouchableOpacity>
        </View>

        {/* Username below the image */}
        <Text
          className={text({ type: 'r10', class: 'pt-1 mr-1.5 ' })}
          style={{ textAlign: 'center' }}>
          {item?.createdBy?.userName}
        </Text>
      </View>
    );
  };

  return (
    <FlatList
      horizontal
      data={data}
      keyExtractor={n => n._id}
      renderItem={renderItem}
      style={styles.container}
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
