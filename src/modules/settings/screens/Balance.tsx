import { View, Text, TouchableOpacity, Image } from 'react-native';
import React from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Exclamation from '../../../../assets/svg/Exclamation.svg';
import Screen from '../../../components/Screen';
import { useCommissionHistoryQuery, useCommissionSummaryQuery } from '../../../services/wallet/wallet.query';
import { useCurrencyDisplay } from '../../../hooks/useCurrencyDisplay';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';

const Balance = ({ navigation }: any) => {
  const { user } = useSelector(userSelector);
  const { formatAmount } = useCurrencyDisplay();
  const { data: commissionHistory } = useCommissionHistoryQuery(1, 1);
  const { data: commissionSummary, isError: isSummaryError } = useCommissionSummaryQuery();
  const commissions = commissionHistory?.commissions ?? [];
  const currencyCode = commissions?.[0]?.currencyUnit ?? 'XOF';
  const cowriesBalance = typeof user?.cowries === 'number' ? user.cowries : 0;
  const totalEarnings = !isSummaryError ? commissionSummary?.netCommission : undefined;
  const totalEarningsText =
    typeof totalEarnings === 'number' ? formatAmount(totalEarnings, currencyCode) : '--';

  return (
    <Screen statusBarStyle="dark-content"><View className="flex-1 bg-white">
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
            <Text className="font-semibold text-[16px] text-black">Balance</Text>
          }
        />
      </View>
      <View className="w-full border-b border-[#D9D9D9]" />
      <View className="flex-1 px-[17.36px] pt-[41px]">
        {/* Cowries balance section (using gifting balance data/card) */}
        <TouchableOpacity 
          className="pb-[37px]"
          onPress={() => navigation.navigate('GiftingBalance')}
          activeOpacity={0.7}
        >
          <View className="flex-row items-center justify-between mb-[15px]">
            <View className="flex-row items-center">
              <Text className="font-semibold text-[16px] leading-[22px] text-black">
                Cowries Balance
              </Text>
              <View className="ml-[4px]">
                <Exclamation />
              </View>
            </View>
            <MaterialIcons name="arrow-forward-ios" color="#000" size={12} />
          </View>
          <View className="flex-row items-center border-b border-[#D9D9D9] pb-[14.64px] px-[19.51px]">
            <View style={{ width: 44, height: 50, overflow: 'visible', justifyContent: 'center' }}>
              <Image
                source={require('../../../../assets/cowries.png')}
                style={{ width: 34, height: 42 }}
                resizeMode="contain"
              />
            </View>
            <Text className="font-normal text-[19.44px] leading-[24.2px] text-black ml-[8px]">
              {cowriesBalance}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Earning Balance section */}
        <TouchableOpacity 
          className="pb-[37px]"
          onPress={() => navigation.navigate('Earning')}
          activeOpacity={0.7}
        >
          <View className="flex-row items-center justify-between mb-[15px]">
            <View className="flex-row items-center">
              <Text className="font-semibold text-[16px] leading-[22px] text-black">
                Earning Balance
              </Text>
              <View className="ml-[4px]">
                <Exclamation />
              </View>
            </View>
            <MaterialIcons name="arrow-forward-ios" color="#000" size={12} />
          </View>
          <View className="flex-row items-center border-b border-[#D9D9D9] pb-[14.64px] px-[19.51px]">
            <Text className="font-normal text-[15.31px] leading-[17.94px] opacity-40 text-black">
              {totalEarningsText}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Close button */}
      <View className="justify-end items-center pb-[68px] px-[42px]">
        <TouchableOpacity 
          className="w-full py-[15.31px] bg-[#1b5a5f] justify-center items-center rounded-[40.83px]"
          onPress={() => navigation.goBack()}
        >
          <Text className="font-medium text-[24.5px] leading-[28.71px] text-white">Close</Text>
        </TouchableOpacity>
      </View>
    </View></Screen>
  );
};

export default Balance;
