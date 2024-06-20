import { ScrollView, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import CommunityPointHeader from '../components/communityPoints/CommunityPointHeader';
import { text } from '../../../theme/text';
import Screen from '../../../components/Screen';

const CommunityWork = () => {
  return (
    <Screen style={{ paddingTop: 28, paddingHorizontal: 20 }}>
      <CommunityPointHeader label="Community work" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flex: 1 }}>
        <View className="justify-center items-center flex-1">
          <Text className={`${text({ type: 'b20' })} text-[#d1d1d1] font-black`}>
            No work done for the community yet
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
};

export default CommunityWork;

const styles = StyleSheet.create({});
