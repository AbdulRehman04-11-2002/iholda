import { FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';

interface ownProps {
  onpress: any;
  data: any;
  onEndReached: () => void;
  isFetching: boolean;
}

const LiveUsersList = ({ onpress, data, onEndReached, isFetching }: ownProps) => {
  const renderItem = ({ item }: { item: any }) => {
    return (
      <View style={styles.itemContainer}>
        <View
          className="rounded-full bg-red-600 absolute items-center"
          style={{
            alignSelf: 'center',
            marginTop: -5,
            zIndex: 10,
          }}
        >
          <Text
            style={{
              color: 'white',
              fontSize: 6,
              padding: 5,
            }}
          >
            Live
          </Text>
        </View>

        <View style={{ justifyContent: 'center', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={() => onpress(item?.channelName, item?.streamToken, item?.streamType)}
            className="rounded-full border-[3px] border-red-600"
          >
            <View className="rounded-full border-[2px] border-white justify-center items-center">
              <CustomProfileAvatar
                photo={item?.createdBy?.photo}
                userName={item?.createdBy?.userName}
                size={56}
                redirectToProfile={false}
                extraStyles={{ borderRadius: 9999 }}
              />
            </View>
          </TouchableOpacity>
        </View>
        <Text numberOfLines={1} ellipsizeMode="tail" style={styles.userName}>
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
      contentContainerStyle={styles.contentContainer}
      showsHorizontalScrollIndicator={false}
      onEndReachedThreshold={0.5}
      onEndReached={onEndReached}
      ListFooterComponent={
        isFetching ? <Text style={{ paddingHorizontal: 10 }}>Loading...</Text> : null
      }
    />
  );
};

export default LiveUsersList;

const styles = StyleSheet.create({
  container: {
    alignContent: 'center',
    paddingTop: 8,
    paddingBottom: 4,
    marginBottom: 0,
  },
  contentContainer: {
    paddingBottom: 6,
  },
  itemContainer: {
    paddingRight: 8,
    paddingBottom: 2,
  },
  userName: {
    fontSize: 10,
    fontFamily: 'Regular',
    textAlign: 'center',
    marginTop: 4,
    marginRight: 6,
    lineHeight: Platform.select({ ios: 14, android: 18, default: 16 }),
    includeFontPadding: true,
    paddingBottom: Platform.OS === 'android' ? 2 : 0,
  },
});
