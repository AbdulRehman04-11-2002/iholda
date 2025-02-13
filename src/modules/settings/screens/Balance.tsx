import { View, Text, TouchableOpacity, Image } from 'react-native';
import React from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Exclamation from '../../../../assets/svg/Exclamation.svg';
import Cowries from '../../../../assets/svg/Cowries.svg';
import Money from '../../../../assets/svg/Money-Icon.svg';

const Balance = ({ navigation }: any) => {
  return (
    <View className="flex-1">
      <View className="p-[15px]">
        <CustomHeader
          ShowBackText="Back"
          customIcon={
            <MaterialIcons
              name="arrow-back-ios"
              color="#000"
              size={24}
              onPress={() => navigation.goBack()}
            />
          }
          showBackIcon
          centerComponent={
            <Text className="font-semibold text-[16px] text-black leading-[22]">Earnings</Text>
          }
        />
      </View>
      <View className="px-[4px]">
        <View className="w-full border border-[#D9D9D9]" />
        <View className="pt-[41px] px-[13.36px]">
          <View className="pb-[37px]">
            <View className="flex-row items-center justify-between pb-[15px]">
              <View className="gap-[16.82px]">
                <View className="flex-row">
                  <Text className="font-semibold text-[16px] leading-[22] text-black">
                    Cowries balance
                  </Text>
                  <Exclamation />
                </View>
                <View className="flex-row items-center pl-[20px]">
                  <Cowries />
                  <Text className="font-normal text-[20.5px] leading-[24.2] text-black">400</Text>
                </View>
              </View>
              <TouchableOpacity className="bg-[#0D99FF] justify-center items-center flex-row p-[9.94px] rounded-[4.97px]">
                <Money />
                <Text className="font-medium text-[9.94px] px-[9.94px] leading-[11.64] text-white">
                  Recharge
                </Text>
                <MaterialIcons name="keyboard-arrow-right" color="#fff" size={10} />
              </TouchableOpacity>
            </View>
            <View className="w-full border-[1.22px] border-[#D9D9D9]" />
          </View>
          <View className="pb-[37px]">
            <View className="flex-row items-center justify-between pb-[15px]">
              <View className="gap-[16.82px]">
                <View className="flex-row">
                  <Text className="font-semibold text-[16px] leading-[22] text-black">
                    Gifting Balance
                  </Text>
                  <Exclamation />
                </View>
                <View className="flex-row items-center pl-[20px]">
                  <Image
                    source={require('../../../../assets/images/Seed.png')}
                    className="w-8 h-8"
                  />
                  <Text className="font-normal text-[20.5px] leading-[24.2] text-black">70</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => navigation.navigate('GiftingBalance')}>
                <MaterialIcons name="arrow-forward-ios" color="#000" size={20} />
              </TouchableOpacity>
            </View>
            <View className="w-full border-[1.22px] border-[#D9D9D9]" />
          </View>
          <View className="pb-[37px]">
            <View className="flex-row items-center justify-between pb-[15px]">
              <View className="gap-[16.82px]">
                <View className="flex-row">
                  <Text className="font-semibold text-[16px] leading-[22] text-black">
                    Earning Balance
                  </Text>
                  <Exclamation />
                </View>
                <View className="flex-row items-center pl-[20px]">
                  <Text className="font-normal text-[15.31px] leading-[17.94] opacity-[0.6] text-black">
                    $400
                  </Text>
                </View>
              </View>
              <TouchableOpacity>
                <MaterialIcons name="arrow-forward-ios" color="#000" size={20} />
              </TouchableOpacity>
            </View>
            <View className="w-full border-[1.22px] border-[#D9D9D9]" />
          </View>
        </View>
      </View>
      <View className="flex-1 justify-end items-center pb-[68px] px-[42px]">
        <TouchableOpacity className="w-full py-[15.31px] bg-black justify-center items-center rounded-[40.83px]">
          <Text className="font-medium text-[24.5px] leading-[28.71] text-white">Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Balance;
