import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import React from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import { height } from '../../../utils/helpers';
import Screen from '../../../components/Screen';

const BasicVerificationSubmited = ({ navigation }: any) => {
  const isSmallScreen = height < 700;

  return (
    <Screen statusBarStyle="dark-content"><ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View className="px-[20px] py-[15.5px]">
        <CustomHeader showBackIcon centerComponent={<Text className="text-base ">Complete</Text>} />
      </View>
      <View className={`${isSmallScreen ? 'mb-8 mt-8' : 'mb-10 mt-14'} items-center`}>
        <Text className={'font-bold text-[40.89px] text-center'}>All Done!!</Text>
        <Image
          source={require('../../../../assets/images/checkImage.png')}
          className="mt-[77.9px]"
        />
      </View>
      <View className="pt-[92px]">
        <Text className={'text-center text-[14px] px-[30px] text-[#00000066]'}>
          Your community verification has now been submitted successfully.
        </Text>
      </View>
      <View className="flex-1 items-center justify-end mb-[80.47px]">
        <TouchableOpacity
          onPress={() =>
            navigation.reset('CommunityVerification', {
              completed: true,
            })
          }
          className="rounded-[38px] border-[5px] border-[#389DD6] py-[12.27px] px-[50px] justify-center items-center"
        >
          <Text className="text-[18.4px] tracking-[0.71px] text-black">Close</Text>
        </TouchableOpacity>
      </View>
    </ScrollView></Screen>
  );
};

export default BasicVerificationSubmited;
