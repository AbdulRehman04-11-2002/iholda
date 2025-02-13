import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Exchnage from '../../../../assets/svg/exchange-icon.svg';
import CashOut from '../../../../assets/svg/cash-out.svg';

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
    <View className="flex-1 bg-white">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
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
              <Text className="font-semibold text-[16px] text-black leading-[22]">History</Text>
            }
          />
        </View>
        <View className="px-[4px]">
          <View className="w-full border border-[#D9D9D9]" />
          <View className="py-[27.51px]">
            {hsitoryData?.map(item => {
              return (
                <View className="pb-[12px]">
                  <View className="px-[23px]">
                    <View className="flex-row justify-between items-center px-[20px] rounded-[17.92px] bg-[#fafafa] py-[9px]">
                      <View className="gap-[6px] flex-row items-center">
                        {item?.title.toLowerCase() === 'exchange' ? <Exchnage /> : <CashOut />}
                        <View>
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
                      <View className="gap-[6px] items-center">
                        <View className="flex-row items-center">
                          <Image
                            source={require('../../../../assets/images/Seed.png')}
                            className="w-4 h-4"
                          />
                          <Text className="font-bold text-[14.46px] leading-[16.94] text-[#FF0000]">
                            -13
                          </Text>
                        </View>
                        <Text className="font-medium text-[9.71px] leading-[9.38] text-[#91919F]">
                          09:30 PM
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default HistoryScreen;

const styles = StyleSheet.create({});
