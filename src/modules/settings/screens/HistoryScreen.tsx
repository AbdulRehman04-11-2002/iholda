import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Exchnage from '../../../../assets/svg/exchange-icon.svg';
import CashOut from '../../../../assets/svg/cash-out.svg';
import Screen from '../../../components/Screen';

const hsitoryData = [
  {
    id: '1',
    title: 'Exchange',
    subTitle: 'Seeds to Cowries',
  },
  {
    id: '2',
    title: 'Cash out',
  },
  {
    id: '3',
    title: 'Exchange',
    subTitle: 'Seeds to Cowries',
  },
  {
    id: '4',
    title: 'Cash out',
  },
  {
    id: '1',
    title: 'Exchange',
    subTitle: 'Seeds to Cowries',
  },
  {
    id: '2',
    title: 'Cash out',
  },
  {
    id: '3',
    title: 'Exchange',
    subTitle: 'Seeds to Cowries',
  },
  {
    id: '4',
    title: 'Cash out',
  },
  {
    id: '1',
    title: 'Exchange',
    subTitle: 'Seeds to Cowries',
  },
  {
    id: '2',
    title: 'Cash out',
  },
  {
    id: '3',
    title: 'Exchange',
    subTitle: 'Seeds to Cowries',
  },
  {
    id: '4',
    title: 'Cash out',
  },
];
const HistoryScreen = ({ navigation }: any) => {
  return (
    <Screen statusBarStyle="dark-content"><View className="flex-1 bg-white">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="px-[15px]">
          <CustomHeader
            leftComponent={
              <View className="flex-row items-center">
                <MaterialIcons
                  name="arrow-back-ios"
                  color="#000"
                  size={24}
                />
                <Text className="text-[17px] text-black tracking-[-0.43px] ml-[3px]">Back</Text>
              </View>
            }
            onPressLeft={() => navigation.goBack()}
            showBackIcon={false}
            centerComponent={
              <Text className="font-semibold text-[16px] text-black">History</Text>
            }
          />
        </View>
        <View className="px-[4px]">
          <View className="w-full border-b border-[#D9D9D9]" />
          <View className="px-[23px] py-[27.51px]">
            {hsitoryData?.map((item, index) => {
              return (
                <View key={index} className="mb-[12px]">
                  <View className="flex-row justify-between items-center px-[16px] rounded-[8px] bg-white py-[10px]" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 }}>
                    <View className="flex-row items-center gap-[12px] flex-1">
                      {item?.title.toLowerCase() === 'exchange' ? <Exchnage /> : <CashOut />}
                      <View className="gap-[2px]">
                        <Text className="font-medium text-[12px] leading-[14.05] text-[#292B2D]">
                          {item?.title}
                        </Text>
                        {item?.subTitle && (
                          <Text className="font-medium text-[9.71px] leading-[11.75] text-[#91919F]">
                            {item?.subTitle}
                          </Text>
                        )}
                      </View>
                    </View>
                    <View className="items-end gap-[2px]">
                      <View className="flex-row items-center">
                        <Image
                          source={require('../../../../assets/images/Seed.png')}
                          className="w-4 h-4"
                        />
                        <Text className="font-bold text-[14.46px] leading-[16.94] text-[#FF0000] ml-[4px]">
                          -13
                        </Text>
                      </View>
                      <Text className="font-medium text-[9.71px] leading-[9.38] text-[#91919F]">
                        09:30 PM
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View></Screen>
  );
};

export default HistoryScreen;

const styles = StyleSheet.create({});
