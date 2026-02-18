import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView, TouchableOpacity } from 'react-native';
import CustomHeader from '../../../components/Header/CustomHeader';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/FontAwesome';
import Screen from '../../../components/Screen';

const postPerformance = [
  {
    id: '1',
    name: 'Views',
    value: '150K',
  },
  {
    id: '1',
    name: 'Likes',
    value: '1K',
  },
  {
    id: '1',
    name: 'Comments',
    value: '105',
  },
  {
    id: '1',
    name: 'Link clicks',
    value: '22',
  },
];
const revenueBreakdown = [
  {
    id: '1',
    name: 'Today',
    value: '500cfa',
  },
  {
    id: '1',
    name: 'This week',
    value: '25,00cfa',
  },
  {
    id: '1',
    name: 'This month',
    value: '45,00cfa',
  },
  {
    id: '1',
    name: 'All time',
    value: '75,000cfa',
  },
];

const EarningDetail = () => {
  const videoRef = useRef(null);
  const [isPaused, setIsPaused] = useState(true);

  const handlePlayPause = () => {
    setIsPaused(!isPaused);
  };
  return (
    <Screen statusBarStyle="dark-content"><View className="flex-1 bg-white">
      <ScrollView>
        <View style={{ paddingHorizontal: 20, paddingVertical: 15.5 }}>
          <CustomHeader
            showBackIcon
            centerComponent={
              <Text className="font-semibold text-base text-black">Earnings</Text>
            }
          />
        </View>
        <View className="pt-6.5 px-6 pb-7 flex-row items-center justify-between">
          <Text className="text-sm text-[#91919F] font-roboto">Total earnings</Text>
          <Text className="text-sm text-[#91919F] font-roboto">7500NGN</Text>
        </View>

        <View className="px-4 relative">
          <Video
            source={require('../../../../assets/images/simplevideo.mp4')}
            style={styles.video}
            paused={isPaused}
            resizeMode="cover"
            ref={videoRef}
          />
          <TouchableOpacity className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 rounded-full p-2.5" onPress={handlePlayPause}>
            <Icon name={isPaused ? 'play' : 'pause'} size={30} color="#FFF" />
          </TouchableOpacity>
        </View>
        <View className="py-[35px] px-[14px]">
          <View className="p-[12px]" style={styles.shadow}>
            <Text className="font-Regular text-[16px] text-[#000000]">Post performance</Text>
            <FlatList
              keyExtractor={item => item.id.toString()}
              data={postPerformance}
              renderItem={({ item }) => (
                <View style={styles.itemContainer}>
                  <Text style={styles.leftText}>{item.name}</Text>
                  <View style={styles.borderContainer} />
                  <Text style={styles.rightText}>{item.value}</Text>
                </View>
              )}
            />
          </View>
          <View className="p-[12px] mt-[12px]" style={styles.shadow}>
            <Text className="font-Regular   text-[16px] text-[#000000]">Revenue breakdown</Text>
            <FlatList
              keyExtractor={item => item.id.toString()}
              data={revenueBreakdown}
              renderItem={({ item }) => (
                <View style={styles.itemContainer}>
                  <Text style={styles.leftText}>{item.name}</Text>
                  <View style={styles.borderContainer} />
                  <Text style={styles.rightText}>{item.value}</Text>
                </View>
              )}
            />
          </View>
        </View>
      </ScrollView>
    </View></Screen>
  );
};

const styles = StyleSheet.create({
  video: {
    width: '100%',
    height: 290,
    borderRadius: 13,
    overflow: 'hidden',
  },
  shadow: {
    backgroundColor: 'white',
    elevation: 1,
    borderRadius: 5,
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    // paddingHorizontal: 16,
  },
  leftText: {
    flex: 2, // Take 2/5 of the space for the left text
    fontSize: 12,
    color: '#91919F',
    textAlign: 'left',
  },
  borderContainer: {
    borderWidth: 0.8, // Border width
    borderColor: '#91919F',
    borderStyle: 'dashed',
    marginHorizontal: 8, // Adjust as needed
    width: '60%',
  },
  rightText: {
    flex: 2, // Take 2/5 of the space for the right text
    fontSize: 12,
    color: '#91919F',
    textAlign: 'right',
  },
});

export default EarningDetail;
