import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import { text } from '../../../theme/text';

interface ownProps {
  onpress: any;
  data: any;
  onEndReached: () => void;
  isFetching: boolean;
}

const LiveUsersList = ({ onpress, data, onEndReached, isFetching }: ownProps) => {
  const renderItem: React.FC<{ item: any }> = ({ item }) => {
    return (
      <View style={{ paddingRight: 8 }}>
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

        <View style={{ justifyContent: 'center', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={() => onpress(item?.channelName, item?.streamToken, item?.streamType)}
            className="rounded-full border-[3px] border-red-600">
            <View className="rounded-full border-[2px] border-white justify-center items-center">
              <Image
                source={{ uri: item?.createdBy?.photo }}
                className="w-12 h-12 rounded-full"
              />
            </View>
          </TouchableOpacity>
        </View>

        <Text
          numberOfLines={1}
          className={text({ type: 'r10', class: 'pt-1 mr-1.5 ' })}
          style={{ textAlign: 'center', lineHeight: 14, paddingBottom: 2 }}>
          {item?.createdBy?.userName}
        </Text>
      </View>
    );
  };

  return (
    <FlatList
      horizontal
      data={data}
      keyExtractor={(n) => n._id}
      renderItem={renderItem}
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsHorizontalScrollIndicator={false}
      onEndReachedThreshold={0.5}
      onEndReached={onEndReached}
      ListFooterComponent={isFetching ? <Text style={{ paddingHorizontal: 10 }}>Loading...</Text> : null}
    />
  );
};

export default LiveUsersList;

const styles = StyleSheet.create({
  container: {
    alignContent: 'center',
    paddingTop: 8,
    paddingBottom: 0,
    marginBottom: 0,
    maxHeight: 100,
  },
  contentContainer: {
    paddingBottom: 4,
  },
});
