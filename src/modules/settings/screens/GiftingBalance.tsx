import { View, Text, Image, TouchableOpacity, FlatList, ScrollView } from 'react-native';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Timer from '../../../../assets/svg/timer.svg';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import Icons from '../../../components/Icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';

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
    heading: 'Yesetrday',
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
    <BottomSheetModalProvider>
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
                <Text className="font-semibold text-[16px] text-black leading-[22]">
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
              <View className="pt-[27px]">
                <View className="justify-center items-center">
                  <View className="flex-row items-center">
                    <Image
                      source={require('../../../../assets/images/Seed.png')}
                      className="w-8 h-8"
                    />
                    <Text className="font-bold text-[30.43px] leading-[35.66px]">180.01</Text>
                  </View>
                  <Text className="text-[#707070] text-[8px] font-normal">Estimate</Text>
                  <Text className="text-[#30C04F] text-[8px] font-semibold">
                    $50
                    <Text className="text-black"> |</Text>
                    <Text className="text-[#707070] text-[8px] font-semibold"> N112,000</Text>
                  </Text>
                </View>
              </View>
              <View className="pt-[38px]">
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: 15,
                  }}>
                  {navigationData.map(item => (
                    <TouchableOpacity
                      key={item.id}
                      className="w-1/2 justify-center items-center"
                      onPress={() => setSelected(item.id)}>
                      <Text
                        className={`text-[12px] text-black font-normal ${
                          item?.id === selected && 'font-bold'
                        }`}>
                        {item.navigationTitle}
                      </Text>
                      {item.id === selected && (
                        <View className="w-full h-[2px] bg-black relative top-[15px]" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
                <View style={{ width: '100%', height: 1, backgroundColor: '#CED7DF' }} />
              </View>
              <>
                {selected === '1' && (
                  <>
                    <View
                      style={{
                        paddingTop: 32,
                        paddingBottom: 24,
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}>
                      <View />
                      <TouchableOpacity
                        onPress={handleOpenBottomSheet}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={{ fontWeight: '400', fontSize: 10, color: '#B5B5B5' }}>
                          {renderSelectedDate()}
                        </Text>
                        <Image
                          source={require('../../../../assets/images/arrow-square-down.png')}
                        />
                      </TouchableOpacity>
                    </View>
                    <View className="pb-10">
                      {liveGifts?.map(item => {
                        return (
                          <View className="pt-[13px]">
                            <Text className="font-medium pb-[4.48px] text-[12px] leading-[14.05] opacity-[0.50] text-[#292B2D]">
                              {item?.heading}
                            </Text>
                            <View className="px-[10px] rounded-[6px] bg-[#fafafa] py-[9px]">
                              {item?.liveGiftsItem.map(items => {
                                return (
                                  <View className="flex-row justify-between items-center pb-[12px]">
                                    <View className="gap-[6px]">
                                      <Text className="font-medium text-[12px] leading-[14.05] text-[#292B2D]">
                                        {items?.title}
                                      </Text>
                                      <Text className="font-medium text-[10px] leading-[11.72] opacity-[0.50] text-[#91919F]">
                                        {items?.subTitle}
                                      </Text>
                                    </View>
                                    <View className="gap-[6px]">
                                      <View className="flex-row items-center">
                                        <Image
                                          source={require('../../../../assets/images/Seed.png')}
                                          className="w-4 h-4"
                                        />
                                        <Text className="font-bold text-[10.76px] leading-[12.61] text-[#00A423]">
                                          +70
                                        </Text>
                                      </View>
                                      <Text className="font-medium text-[8px] leading-[9.38] opacity-[0.50] text-[#91919F]">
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
                    <View
                      style={{
                        paddingTop: 32,
                        paddingBottom: 24,
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}>
                      <View />
                      <TouchableOpacity
                        onPress={handleOpenBottomSheet}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={{ fontWeight: '400', fontSize: 10, color: '#B5B5B5' }}>
                          {renderSelectedDate()}
                        </Text>
                        <Image
                          source={require('../../../../assets/images/arrow-square-down.png')}
                        />
                      </TouchableOpacity>
                    </View>
                    <View className="pb-10">
                      {postGift?.map(item => {
                        return (
                          <View className="pt-[13px]">
                            <View className="px-[10px] rounded-[6px] bg-[#fafafa] py-[9px]">
                              <Text className="font-medium pb-[8px] text-[12px] leading-[14.05] text-[#292B2D]">
                                {item?.heading}
                              </Text>
                              {item?.postGiftsItem.map(items => {
                                return (
                                  <View className="flex-row justify-between items-center pb-[8px]">
                                    <View className="gap-[6px] flex-row items-center">
                                      <Image
                                        source={require('../../../../assets/images/gift-icon.png')}
                                        className="w-[50px] h-[50px] rounded-[3.12px]"
                                      />
                                      <Text className="font-medium text-[12px] leading-[14.05] text-[#292B2D]">
                                        {items?.title}
                                      </Text>
                                    </View>
                                    <View className="gap-[6px] items-center">
                                      <View className="flex-row items-center">
                                        <Image
                                          source={require('../../../../assets/images/Seed.png')}
                                          className="w-4 h-4"
                                        />
                                        <Text className="font-bold text-[10.76px] leading-[12.61] text-[#00A423]">
                                          +0.01
                                        </Text>
                                      </View>
                                      <Text className="font-medium text-[8px] leading-[9.38] opacity-[0.50] text-[#91919F]">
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
                        selectedDotColor: 'orange',
                      },
                    }}
                  />
                </View>
              </BottomSheetModal>
            </View>
          </View>
        </ScrollView>
        <View
          className=" bg-white px-[20px] pb-[30px] pt-[23px] flex-row justify-between"
          style={{
            shadowColor: '#000',
            elevation: 5,
          }}>
          <TouchableOpacity
            onPress={() => navigation.navigate('BalanceCalculatorScreen')}
            className="bg-[#C4C4C4] py-[13px] px-[31px] rounded-[40px] justify-center items-center">
            <Text className="font-medium text-[13px] text-black">Change to Cowries</Text>
          </TouchableOpacity>
          <TouchableOpacity className="bg-[#03A9F4] py-[13px] px-[55px] rounded-[40px] justify-center items-center">
            <Text className="font-medium text-[14px] text-white">Cash out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </BottomSheetModalProvider>
  );
};

export default GiftingBalance;
