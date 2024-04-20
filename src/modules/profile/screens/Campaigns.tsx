import { ScrollView, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import CommunityPointHeader from '../components/communityPoints/CommunityPointHeader';
import { text } from '../../../theme/text';

const Campaigns = () => {
  return (
    <View className="px-5 pt-7 bg-white flex-1">
      <CommunityPointHeader label="Campaigns" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flex: 1 }}>
        <View className="justify-center items-center flex-1">
          <Text className={`${text({ type: 'b20' })} text-[#d1d1d1] font-black`}>
            No Campaign activities
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default Campaigns;

const styles = StyleSheet.create({});
