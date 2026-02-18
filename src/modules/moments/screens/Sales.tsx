import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ScrollView,
} from 'react-native';
import React, { useEffect } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import { useSelector } from 'react-redux';
import socketService from '../../../services/client/Socket';
import { SOCKET_EVENTS, socketEvent } from '../../../services/socket/events';
import Screen from '../../../components/Screen';

const buttonText = [
  {
    id: '1',
    text: 'Today',
    timePeriod: 'today',
  },
  {
    id: '2',
    text: 'This week',
    timePeriod: 'this_week',
  },
  {
    id: '3',
    text: 'This month',
    timePeriod: 'this_month',
  },
  {
    id: '4',
    text: 'All',
  },
];

const Sales = ({ navigation }: any) => {
  const [isActiveText, setIsActiveText] = React.useState('completed');
  const [isSelectButton, setIsSelectButton] = React.useState('1');
  const [timePeriod, setTimePeriod] = React.useState<any>('today');
  const [alltimePeriod, setAllTimePeriod] = React.useState<any>(false);
  const [salesData, setSalesData] = React.useState<any>({});
  const { channelName, streamCreatedBy } = useSelector((state: any) => state.goLive);

  const getLiveSell = () => {
    let liveSellData;
    if (alltimePeriod) {
      liveSellData = {
        channel: channelName,
        orderType: isActiveText,
      };
    } else {
      liveSellData = {
        channel: channelName,
        orderType: isActiveText,
        period: timePeriod,
      };
    }
    console.log('getLiveSell ~ liveSellData:', liveSellData);
    socketService.emit(SOCKET_EVENTS.GET_LIVE_SALES, liveSellData);
  };

  const listenLiveSell = (data: any) => {
    console.log('listenLiveSell ~ data:', data?.sales?.[0]);
    setSalesData(data);
  };

  useEffect(() => {
    socketService.on(socketEvent.getLiveSalesForUser(streamCreatedBy), listenLiveSell);

    return () => {
      socketService.removeListener(socketEvent.getLiveSalesForUser(streamCreatedBy), listenLiveSell);
    };
  }, []);

  useEffect(() => {
    getLiveSell();
  }, [isActiveText, timePeriod]);

  const maskUsername = (name?: string) => {
    if (!name) return '@****';
    if (name.length <= 3) return `@${name}***`;
    return `@${name.slice(0, 2)}${'*'.repeat(4)}`;
  };

  return (
    <Screen statusBarStyle="dark-content"><ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="px-[20px] py-[24px]">
          <CustomHeader
            showBackIcon
            backIconColor="#667085"
            crossIcon={true}
            centerComponent={
              <Text style={{ opacity: 0.65 }} className="text-black font-black text-[33px]">
                Live Sales
              </Text>
            }
          />
        </View>

        <View className="px-[24px]">
          {/* Tab Switcher */}
          <View className="rounded-[6px] border border-[#F6F6F6] p-[6px] flex-row" style={{ gap: 25 }}>
            <TouchableOpacity
              onPress={() => setIsActiveText('pending')}
              className={`${
                isActiveText === 'pending' ? 'bg-[#035244]' : ''
              } rounded-[6px] flex-1 items-center justify-center py-[6px] px-[12px]`}
            >
              <Text
                className={`font-medium text-[16px] ${
                  isActiveText === 'pending' ? 'text-white' : 'text-[#A8A8A8]'
                }`}
              >
                Pending Orders
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsActiveText('completed')}
              className={`${
                isActiveText === 'completed' ? 'bg-[#035244]' : ''
              } rounded-[6px] flex-1 items-center justify-center py-[6px] px-[12px]`}
            >
              <Text
                className={`font-medium text-[16px] ${
                  isActiveText === 'completed' ? 'text-white' : 'text-[#A8A8A8]'
                }`}
              >
                Completed Orders
              </Text>
            </TouchableOpacity>
          </View>

          {/* Stats Card */}
          <View className="pt-[12px]">
            {isActiveText === 'completed' ? (
              <View
                style={styles.statsCard}
                className="rounded-[12px] border border-[#D4F4FF] p-[24px] flex-row justify-between items-center"
              >
                <View className="flex-1 gap-[12px]">
                  <Text className="text-black text-[12px] font-Regular">Number of Sales</Text>
                  <Text className="text-black text-[24px] font-Regular">
                    {salesData?.totalSales ?? 0}
                  </Text>
                </View>
                <View className="gap-[12px] items-end">
                  <Text className="text-black text-[12px] font-Regular">Total Commission</Text>
                  <Text className="text-black text-[24px] font-Regular">
                    {salesData?.totalCommission ?? 0}NGN
                  </Text>
                </View>
              </View>
            ) : (
              <View
                style={styles.statsCard}
                className="rounded-[12px] border border-[#D4F4FF] p-[24px] flex-row justify-between items-center"
              >
                <View className="gap-[12px]">
                  <Text className="text-black text-[12px] font-Regular">Total Commission</Text>
                  <Text className="text-black text-[24px] font-Regular">
                    {salesData?.totalCommission ?? 0}NGN
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Time Period Buttons */}
          <View className="pt-[16px]">
            <FlatList
              data={buttonText}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => {
                const isSelected = item.id === isSelectButton;
                return (
                  <View className="mr-2">
                    <TouchableOpacity
                      onPress={() => {
                        setIsSelectButton(item.id);
                        setTimePeriod(item.timePeriod);
                        if (item.text === 'All') {
                          setAllTimePeriod(true);
                        } else {
                          setAllTimePeriod(false);
                        }
                      }}
                      style={[
                        styles.periodButton,
                        isSelected
                          ? styles.periodButtonActive
                          : styles.periodButtonInactive,
                        item.id === '4' ? { paddingHorizontal: 14 } : { paddingHorizontal: 24 },
                      ]}
                    >
                      <Text
                        className={`font-medium text-[12.5px] ${
                          isSelected ? 'text-white' : 'text-[#A8A8A8]'
                        }`}
                      >
                        {item.text}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              }}
            />
          </View>
        </View>

        {/* Sales Table */}
        <View className="pt-[12px] flex-1">
          {/* Table Header */}
          <View className="bg-[#F6F6F6] py-[12px] px-[20px] flex-row items-center">
            <Text className="text-[#6B7280] font-medium text-[12.5px] tracking-[0.06px]" style={{ width: '38%' }}>
              ORDER DETAILS
            </Text>
            <Text className="text-[#6B7280] font-medium text-[12.5px] tracking-[0.06px]" style={{ width: '24%' }}>
              BUYER NAME
            </Text>
            <Text className="text-[#6B7280] font-medium text-[12.5px] tracking-[0.06px]" style={{ width: '22%' }}>
              COMMISSION
            </Text>
            <Text className="text-[#6B7280] font-medium text-[12.5px] tracking-[0.06px]" style={{ width: '16%' }}>
              DATE
            </Text>
          </View>

          {/* Table Rows */}
          {salesData?.sales?.length > 0 ? (
            salesData.sales.map((item: any, index: number) => (
              <View
                key={index}
                className="px-[20px] py-[10px] flex-row items-center border-b border-[#F6F6F6]"
              >
                {/* Order Details */}
                <View className="flex-row items-center" style={{ width: '38%' }}>
                  <Image
                    source={
                      item?.items?.[0]?.image
                        ? { uri: item.items[0].image }
                        : require('../../../../assets/images/chines-food.png')
                    }
                    style={styles.foodImage}
                  />
                  <Text
                    className="text-[#1F2937] text-[12.5px] font-Regular ml-[10px]"
                    numberOfLines={1}
                    style={{ flex: 1 }}
                  >
                    {item?.items?.[0]?.name}
                  </Text>
                </View>

                {/* Buyer Name */}
                <Text
                  className="text-[#1F2937] text-[14.5px] font-Regular"
                  style={{ width: '24%' }}
                >
                  {maskUsername(item?.buyerName || item?.buyer?.userName)}
                </Text>

                {/* Commission */}
                <Text
                  className="text-[#1F2937] text-[14.5px] font-Regular"
                  style={{ width: '22%' }}
                >
                  {item?.commission} NGN
                </Text>

                {/* Date */}
                <Text
                  className="text-[#1F2937] text-[14.5px] font-medium"
                  style={{ width: '16%' }}
                  numberOfLines={1}
                >
                  {item?.createdAt
                    ? new Date(item.createdAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : ''}
                </Text>
              </View>
            ))
          ) : (
            <View className="flex-1 justify-center items-center py-[40px]">
              <Text className="text-[#A8A8A8] text-[14px]">No orders yet</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView></Screen>
  );
};

export default Sales;

const styles = StyleSheet.create({
  statsCard: {
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: 'rgba(153, 224, 247, 0.24)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 12,
  },
  periodButton: {
    height: 38,
    borderRadius: 62,
    justifyContent: 'center',
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#035244',
  },
  periodButtonInactive: {
    borderWidth: 1,
    borderColor: '#F6F6F6',
  },
  foodImage: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#EEE',
  },
});
