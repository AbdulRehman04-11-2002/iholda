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
import Header from '../../../components/Header/Header';
import CustomHeader from '../../../components/Header/CustomHeader';
import { useSelector } from 'react-redux';
import socketService from '../../../services/client/Socket';
import { SOCKET_EVENTS, socketEvent } from '../../../services/socket/events';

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
  console.log('🚀 ~ Sales ~ alltimePeriod:', alltimePeriod);
  const [salesData, setSalesData] = React.useState<any>({});
  const { channelName, streamCreatedBy } = useSelector((state: any) => state.goLive);
  console.log('🚀 ~ Sales ~ streamCreatedBy:', streamCreatedBy);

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
        orderType: 'New Order',
        period: timePeriod,
      };
    }
    console.log('🚀 ~ getLiveSell ~ liveSellData:', liveSellData);
    socketService.emit(SOCKET_EVENTS.GET_LIVE_SALES, liveSellData);
  };

  const listenLiveSell = (data: any) => {
    console.log('🚀 ~ listenLiveSell ~ data:', data?.sales[0]);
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
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
      <View className="flex-1 bg-white">
        <View className="px-[20px] py-[24px]">
          <CustomHeader
            showBackIcon
            backIconColor="#667085"
            crossIcon={true}
            centerComponent={
              <Text className="text-black font-black text-[33.34px]">Live Sales</Text>
            }
          />
        </View>
        <View className="px-[24px]">
          <View className="rounded-[6.25px] border border-[#F6F6F^] py-[12.5px] px-[6.25px] flex-row justify-between">
            <TouchableOpacity
              onPress={() => setIsActiveText('pending')}
              className={`${
                isActiveText === 'pending' && 'bg-[#000]'
              } rounded-[6.25px] w-1/2 items-center py-[6.25px]`}
            >
              <Text
                className={`font-medium text-[16.67px] text-[#A8A8A8] ${
                  isActiveText === 'pending' && 'text-white'
                }`}
              >
                Pending Orders
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsActiveText('completed')}
              className={`${
                isActiveText === 'completed' && 'bg-[#00B2EB]'
              } rounded-[6.25px] w-1/2 items-center py-[6.25px]`}
            >
              <Text
                className={`font-medium text-[16.67px] text-[#A8A8A8] ${
                  isActiveText === 'completed' && 'text-white'
                }`}
              >
                Complete Orders
              </Text>
            </TouchableOpacity>
          </View>
          <View className="pt-[19px]">
            {isActiveText === 'Complete Orders' ? (
              <View
                style={styles.shadowProp}
                className="rounded-[12px] border border-[#D4F4FF] p-[24px] flex-row justify-between items-center"
              >
                <View className="gap-[12px]">
                  <Text className="text-black text-[12px] font-Regular">Number of Sales</Text>
                  <Text className="text-black text-[24px] font-Regular">
                    {salesData?.totalSales}
                  </Text>
                </View>
                <View className="gap-[12px]">
                  <Text className="text-black text-[12px] font-Regular">Total Commission</Text>
                  <Text className="text-black text-[24px] font-Regular">
                    {salesData?.totalCommission}NGN
                  </Text>
                </View>
              </View>
            ) : (
              <View
                style={styles.shadowProp}
                className="rounded-[12px] border border-[#D4F4FF] p-[24px] flex-row justify-between items-center"
              >
                <View className="gap-[12px]">
                  <Text className="text-black text-[12px] font-Regular">Total Commission</Text>
                  <Text className="text-black text-[24px] font-Regular">
                    {salesData?.totalCommission}
                  </Text>
                </View>
              </View>
            )}
          </View>
          <View className="pt-[20px]">
            <FlatList
              data={buttonText}
              keyExtractor={(item, index) => item?.id.toLocaleString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => {
                return (
                  <View className="mr-2">
                    <TouchableOpacity
                      onPress={() => {
                        setIsSelectButton(item?.id);
                        setTimePeriod(item?.timePeriod);
                        if (item?.text === 'All') {
                          setAllTimePeriod(true);
                        } else {
                          setAllTimePeriod(false);
                        }
                      }}
                      className={`${
                        item?.id === '4' ? 'px-[14.5px]' : 'px-[40px]'
                      } py-[12px] rounded-[62px] ${
                        item?.id === isSelectButton ? 'bg-[#00B2EB]' : 'border border-[#A8A8A8]'
                      } justify-center items-center`}
                    >
                      <Text
                        className={`font-medium text-[12.5px] ${
                          item?.id === isSelectButton ? 'text-[#424242]' : ' text-[#A8A8A8]'
                        }`}
                      >
                        {item?.text}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              }}
            />
          </View>
        </View>
        <View className="pt-[12px]">
          <View className="bg-[#F6F6F6] py-[13px] px-[21px] flex-row justify-between items-center">
            <Text className="text-[#6B7280] font-medium text-[12.5px] leading-[16.7] w-[40%]">
              ORDER DETAILS
            </Text>
            <Text className="text-[#6B7280] font-medium text-[12.5px] leading-[16.7]">
              BUYER NAME
            </Text>
            <Text className="text-[#6B7280] font-medium text-[12.5px] leading-[16.7]">
              COMMISSION
            </Text>
          </View>
          <FlatList
            data={salesData?.sales}
            keyExtractor={(_, index) => index.toLocaleString()}
            renderItem={({ item }) => {
              return (
                <View className="px-[22px] py-[8.5px] flex-row items-center justify-between border-b border-[#F6F6F6]">
                  <View className="flex-row items-center w-[40%]">
                    <Image
                      source={require('../../../../assets/images/chines-food.png')}
                      className="w-[30px] h-[30px] rounded-[6.25px]"
                    />
                    <Text className="text-[#1F2937] text-[12.5px] font-Regular ml-[10.42px]">
                      {item?.items[0]?.name}
                    </Text>
                  </View>
                  <Text className="text-[#1F2937] text-[14.59px] font-Regular ml-[10.42px]">
                    @jo*****
                  </Text>
                  <Text className="text-[#1F2937] font-Regular ml-[10.42px]">
                    {item?.commission} Cowries
                  </Text>
                </View>
              );
            }}
          />
        </View>
      </View>
    </ScrollView>
  );
};

export default Sales;

const styles = StyleSheet.create({
  shadowProp: {
    backgroundColor: 'white',
    elevation: 2,
  },
});
