import { ScrollView, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import CommunityPointHeader from '../components/communityPoints/CommunityPointHeader';
import PlasticRescueList from '../components/communityPoints/PlasticRescueList';

const PlasticRescue = ({ navigation }: any) => {
  return (
    <View className="px-5 pt-7 bg-white flex-1">
      <CommunityPointHeader label="Plastics rescue" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className={`flex-row justify-between py-10`}>
          <View className="border border-[#9f9f9f] px-8 py-2 w-[180px] items-center rounded-lg">
            <Text className={`${text({ type: 'r24' })} text-[#7a7a7a]`}>This Week</Text>
            <Text className={`${text({ type: 'b24' })} font-[800] text-[#7a7a7a]`}>0</Text>
          </View>
          <View className="border border-[#9f9f9f] px-8 py-2 w-[180px] items-center rounded-lg">
            <Text className={`${text({ type: 'r24' })} text-[#7a7a7a]`}>All Time</Text>
            <Text className={`${text({ type: 'b24' })} text-[#7a7a7a]`}>1.2K</Text>
          </View>
        </View>
        <View>
          <Text className={`${text({ type: 'b20' })} text-[#7a7a7a] mb-5`}>Past rescues</Text>
          <PlasticRescueList />
        </View>
      </ScrollView>
    </View>
  );
};

export default PlasticRescue;

const styles = StyleSheet.create({});
