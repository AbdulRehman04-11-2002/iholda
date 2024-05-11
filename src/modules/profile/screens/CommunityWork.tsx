import { ScrollView, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import CommunityPointHeader from '../components/communityPoints/CommunityPointHeader';
import { text } from '../../../theme/text';

const CommunityWork = () => {
  return (
    <View className="px-5 pt-7 bg-white flex-1">
      <CommunityPointHeader label="Community work" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flex: 1 }}>
        <View className="justify-center items-center flex-1">
          <Text className={`${text({ type: 'b20' })} text-[#d1d1d1] font-black`}>
            No work done for the community yet
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default CommunityWork;

const styles = StyleSheet.create({});
