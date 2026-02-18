import { View, Text, Image, TouchableOpacity } from 'react-native';
import React from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import Illustration from '../../../../assets/svg/Illustration.svg'
import Screen from '../../../components/Screen';

const CreatorEarningSummary = ({ navigation }: any) => {
  return (
    <Screen statusBarStyle="dark-content"><View className="flex-1">
      <View className="px-[20px] py-[15.5px]">
        <CustomHeader showBackIcon centerComponent={<Text className="text-base ">Earnings</Text>} />
      </View>
      <View className="pt-[112px] items-center">
        <Illustration width={200} height={200}/>
        <Text className="pt-[24px] text-center px-[63px] text-[13px] text-black">
          You don’t have any earnings yet. You need to review restaurants and post them to receive
          commissions.
        </Text>
      </View>
      <View className="items-center justify-end flex-1 mb-[100px]">
        <TouchableOpacity
          onPress={() => navigation.navigate('Earning')}
          className="py-[12px] px-[46px] bg-[#389DD6] rounded-[45px]">
          <Text className="font-bold text-white text-[12px]">Explore local restaurants</Text>
        </TouchableOpacity>
      </View>
    </View></Screen>
  );
};

export default CreatorEarningSummary;
