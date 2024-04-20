import { View, Text, ScrollView } from 'react-native';
import React from 'react';
import CommunityPointHeader from '../components/communityPoints/CommunityPointHeader';
import { Image } from 'react-native';
import { text } from '../../../theme/text';
import MeetupsList from '../components/communityPoints/MeetupsList';

const Meetups = () => {
  return (
    <View className="px-5 pt-7 bg-white flex-1">
      <CommunityPointHeader label="Meetups" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="py-8">
          <MeetupsList />
        </View>
      </ScrollView>
    </View>
  );
};

export default Meetups;
