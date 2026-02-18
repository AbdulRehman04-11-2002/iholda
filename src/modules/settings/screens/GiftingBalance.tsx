import { View, Text, Image, TouchableOpacity, FlatList, ScrollView } from 'react-native';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Timer from '../../../../assets/svg/timer.svg';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import Icons from '../../../components/Icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Screen from '../../../components/Screen';

// Locale configuration for the Calendar
LocaleConfig.locales['en'] = {
  monthNames: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  monthNamesShort: [
    'Jan.',
    'Feb.',
    'Mar.',
    'Apr.',
    'May',
    'Jun.',
    'Jul.',
    'Aug.',
    'Sep.',
    'Oct.',
    'Nov.',
    'Dec.',
  ],
  dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};
LocaleConfig.defaultLocale = 'en';

const navigationData = [
  {
    id: '1',
    navigationTitle: 'Live Gifts',
  },
  {
    id: '2',
    navigationTitle: 'Post Gifts',
  },
];

const liveGifts = [
  {
    heading: 'Today',
    liveGiftsItem: [
      {
        title: 'Live stream',
        subTitle: 'Live stream',
      },
      {
        title: 'Live stream',
        subTitle: 'Live stream',
      },
    ],
  },
  {
    heading: 'Yesterday',
    liveGiftsItem: [
      {
        title: 'Live stream',
        subTitle: 'Live stream',
      },
      {
        title: 'Live stream',
        subTitle: 'Live stream',
      },
    ],
  },
  {
    heading: '12/07/2024',
    liveGiftsItem: [
      {
        title: 'Live stream',
        subTitle: 'Live stream',
      },
      {
        title: 'Live stream',
        subTitle: 'Live stream',
      },
    ],
  },
  {
    heading: '10/07/2024',
    liveGiftsItem: [
      {
        title: 'Live stream',
        subTitle: 'Live stream',
      },
    ],
  },
  {
    heading: '10/07/2024',
    liveGiftsItem: [
      {
        title: 'Live stream',
        subTitle: 'Live stream',
      },
    ],
  },
];
const postGift = [
  {
    heading: 'Today',
    postGiftsItem: [
      {
        title: 'Post name 1',
      },
      {
        title: 'Post name 2',
      },
      {
        title: 'Post name 3',
      },
    ],
  },
  {
    heading: 'Yesterday',
    postGiftsItem: [
      {
        title: 'Post name 4',
      },
      {
        title: 'Post name 5',
      },
      {
        title: 'Post name 6',
      },
    ],
  },
];
const GiftingBalance = ({ navigation }: any) => {
  const [selected, setSelected] = useState('1');
  const [selectedDate, setSelectedDate] = useState('');
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ['45%', '50%'], []);

  const handleOpenBottomSheet = useCallback(() => {
    bottomSheetModalRef.current?.present();
  }, []);

  const handleCloseBottomSheet = useCallback(() => {
    bottomSheetModalRef.current?.dismiss();
  }, []);

  const handleDayPress = (day: any) => {
    setSelectedDate(day.dateString);
    handleCloseBottomSheet();
  };

  const renderSelectedDate = () => {
    if (!selectedDate) return 'Select Date';

    const dateParts = selectedDate.split('-');
    const day = dateParts[2];
    const monthIndex = parseInt(dateParts[1], 10) - 1;
    const monthShort = LocaleConfig.locales.en.monthNamesShort[monthIndex];

    return `${day}-${monthShort}`;
  };
  return (
    <Screen statusBarStyle="dark-content"><BottomSheetModalProvider>
      <View className="flex-1 bg-white">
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
                <Text className="font-semibold text-[16px] text-black">
                  Gifting Balance
                </Text>
              }
              rightComponent={
                <TouchableOpacity onPress={() => navigation.navigate('HistoryScreen')}>
                  <Timer />
                </TouchableOpacity>
              }
            />
          </View>
          <View className="px-[4px]">
            <View className="w-full border border-[#D9D9D9]" />
            <View className="px-[24px]">
              <View className="pt-[27px] pb-[38px]">
                <View className="justify-center items-center">
                  <View className="flex-row items-center justify-center">
                    <Image
                      source={require('../../../../assets/images/Seed.png')}
                      className="w-[21.97px] h-[32.89px]"
                    />
                    <Text className="font-bold text-[30.43px] leading-[35.66px] text-black ml-[8px]">180.01</Text>
                  </View>
                  <Text className="text-[#707070] text-[8px] font-normal mt-[1px]">Estimate</Text>
                  <View className="flex-row items-center justify-center mt-[3px]">
                    <Text className="text-[#30C04F] text-[8px] font-semibold">$50</Text>
                    <View className="w-[0.5px] h-[11px] bg-black mx-[3px]" />
                    <Text className="text-[#707070] text-[8px] font-semibold">N112,000</Text>
                  </View>
                </View>
              </View>
              <View className="relative">
                <View className="flex-row items-center pb-[15px]">
                  {navigationData.map(item => (
                    <TouchableOpacity
                      key={item.id}
                      className="flex-1 justify-center items-center"
                      onPress={() => setSelected(item.id)}>
                      <Text
                        className={`text-[12px] text-black ${
                          item?.id === selected ? 'font-bold' : 'font-normal opacity-50'
                        }`}>
                        {item.navigationTitle}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <View className="w-full h-[1px] bg-[#CED7DF] relative">
                  <View className="absolute left-0 top-0 w-1/2 h-[2.3px] bg-black" style={{ display: selected === '1' ? 'flex' : 'none' }} />
                  <View className="absolute right-0 top-0 w-1/2 h-[2.3px] bg-black" style={{ display: selected === '2' ? 'flex' : 'none' }} />
                </View>
              </View>
              <>
                {selected === '1' && (
                  <>
                    <View className="flex-row items-center justify-between pt-[32px] pb-[24px]">
                      <Text className="text-[#B5B5B5] text-[10px] font-normal">Today</Text>
                      <TouchableOpacity
                        onPress={handleOpenBottomSheet}
                        className="flex-row items-center">
                        <Text className="text-[#B5B5B5] text-[10px] font-normal mr-[8px]">
                          {renderSelectedDate()}
                        </Text>
                        <Image
                          source={require('../../../../assets/images/arrow-square-down.png')}
                          className="w-4 h-4"
                        />
                      </TouchableOpacity>
                    </View>
                    <View className="pb-10">
                      {liveGifts?.map((item, index) => {
                        return (
                          <View key={index} className="pt-[13px]">
                            <Text className="font-medium text-[12px] leading-[14.05] opacity-50 text-[#292B2D] mb-[4.48px] px-[5px]">
                              {item?.heading}
                            </Text>
                            <View className="bg-[rgba(245,245,245,0.5)] rounded-[6px] px-[6px] pb-[6px]">
                              {item?.liveGiftsItem.map((items, itemIndex) => {
                                const isLast = itemIndex === item.liveGiftsItem.length - 1;
                                return (
                                  <View 
                                    key={itemIndex} 
                                    className={`flex-row justify-between items-center px-[10px] ${isLast ? 'pt-[6px]' : 'pt-[6px] pb-[12px]'}`}
                                  >
                                    <View className="gap-[6px] flex-1">
                                      <Text className="font-medium text-[12px] leading-[14.05] text-[#292B2D]">
                                        {items?.title}
                                      </Text>
                                      <Text className="font-medium text-[10px] leading-[11.72] opacity-50 text-[#91919F]">
                                        {items?.subTitle}
                                      </Text>
                                    </View>
                                    <View className="gap-[3px] items-end">
                                      <View className="flex-row items-center">
                                        <Image
                                          source={require('../../../../assets/images/Seed.png')}
                                          className="w-[7.9px] h-[10.94px]"
                                        />
                                        <Text className="font-bold text-[10.76px] leading-[12.61] text-[#00A423] ml-[2px]">
                                          +70
                                        </Text>
                                      </View>
                                      <Text className="font-medium text-[8px] leading-[9.38] opacity-50 text-[#91919F]">
                                        09:30 PM
                                      </Text>
                                    </View>
                                  </View>
                                );
                              })}
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  </>
                )}
                {selected === '2' && (
                  <>
                    <View className="flex-row items-center justify-between pt-[32px] pb-[24px]">
                      <Text className="text-[#B5B5B5] text-[10px] font-normal">Today</Text>
                      <TouchableOpacity
                        onPress={handleOpenBottomSheet}
                        className="flex-row items-center">
                        <Text className="text-[#B5B5B5] text-[10px] font-normal mr-[8px]">
                          {renderSelectedDate()}
                        </Text>
                        <Image
                          source={require('../../../../assets/images/arrow-square-down.png')}
                          className="w-4 h-4"
                        />
                      </TouchableOpacity>
                    </View>
                    <View className="pb-10">
                      {postGift?.map((item, index) => {
                        return (
                          <View key={index} className="pt-[13px]">
                            <Text className="font-medium text-[12px] leading-[14.05] opacity-50 text-[#292B2D] mb-[4.48px] px-[5px]">
                              {item?.heading}
                            </Text>
                            <View className="bg-[rgba(245,245,245,0.5)] rounded-[6px] px-[6px] pb-[6px]">
                              {item?.postGiftsItem.map((items, itemIndex) => {
                                const isLast = itemIndex === item.postGiftsItem.length - 1;
                                return (
                                  <View 
                                    key={itemIndex} 
                                    className={`flex-row justify-between items-center px-[10px] ${isLast ? 'pt-[6px]' : 'pt-[6px] pb-[8px]'}`}
                                  >
                                    <View className="gap-[6px] flex-row items-center">
                                      <Image
                                        source={require('../../../../assets/images/gift-icon.png')}
                                        className="w-[50px] h-[50px] rounded-[3.12px]"
                                      />
                                      <Text className="font-medium text-[12px] leading-[14.05] text-[#292B2D]">
                                        {items?.title}
                                      </Text>
                                    </View>
                                    <View className="gap-[3px] items-end">
                                      <View className="flex-row items-center">
                                        <Image
                                          source={require('../../../../assets/images/Seed.png')}
                                          className="w-[7.9px] h-[10.94px]"
                                        />
                                        <Text className="font-bold text-[10.76px] leading-[12.61] text-[#00A423] ml-[2px]">
                                          +0.01
                                        </Text>
                                      </View>
                                      <Text className="font-medium text-[8px] leading-[9.38] opacity-50 text-[#91919F]">
                                        09:30 PM
                                      </Text>
                                    </View>
                                  </View>
                                );
                              })}
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  </>
                )}
              </>
            </View>
            <View style={{ paddingHorizontal: 8 }}>
              <BottomSheetModal
                ref={bottomSheetModalRef}
                snapPoints={snapPoints}
                handleIndicatorStyle={{ display: 'none' }}
                backgroundStyle={{
                  backgroundColor: '#fff',
                  marginHorizontal: 8,
                  borderRadius: 12,
                }}>
                <View style={{ paddingHorizontal: 20 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}>
                    <View />
                    <Text style={{ fontSize: 10, fontWeight: '600', color: 'black' }}>
                      Choose Date
                    </Text>
                    <TouchableOpacity onPress={handleCloseBottomSheet}>
                      <Icons.CrossIcon height={20} />
                    </TouchableOpacity>
                  </View>
                  <Calendar
                    onDayPress={handleDayPress}
                    markedDates={{
                      [selectedDate]: {
                        selected: true,
                        disableTouchEvent: true,
                        selectedColor: 'orange',
                      },
                    }}
                  />
                </View>
              </BottomSheetModal>
            </View>
          </View>
        </ScrollView>
        <View
          className="bg-white px-[34px] pb-[30px] pt-[23px] flex-row justify-between items-center"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.25,
            shadowRadius: 4,
            elevation: 5,
          }}>
          <TouchableOpacity
            onPress={() => navigation.navigate('BalanceCalculatorScreen')}
            className="bg-[#c4c4c4] py-[15px] px-[50px] rounded-[40px] justify-center items-center">
            <Text className="font-medium text-[14px] text-black">Exchange</Text>
          </TouchableOpacity>
          <TouchableOpacity className="bg-[#1b5a5f] py-[15px] px-[50px] rounded-[40px] justify-center items-center">
            <Text className="font-medium text-[14px] text-white">Cash out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </BottomSheetModalProvider></Screen>
  );
};

export default GiftingBalance;
