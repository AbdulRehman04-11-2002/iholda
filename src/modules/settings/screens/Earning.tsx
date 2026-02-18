import { View, Text, TouchableOpacity, Image, FlatList } from 'react-native';
import React, { useMemo, useRef, useCallback, useState } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import Icons from '../../../components/Icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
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
    navigationTitle: 'Sales commission',
  },
  {
    id: '2',
    navigationTitle: 'Reviews',
  },
  {
    id: '3',
    navigationTitle: 'Ads',
  },
];

const Earning = ({ navigation }: any) => {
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
        <View className="px-5 py-4">
          <CustomHeader
            showBackText="Back"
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
              <Text className="font-semibold text-base text-black">Earnings</Text>
            }
          />
        </View>
        <View className="py-16">
          <View className="justify-center items-center gap-4">
            <Text className="text-base text-black">Total earnings</Text>
            <Text className="text-xl font-semibold text-[#30c04f]">135,000NGN</Text>
          </View>
        </View>
        <View className="px-6">
          <View className="flex-row items-center justify-between pb-4">
            {navigationData.map(item => (
              <TouchableOpacity
                key={item.id}
                className="w-1/3 justify-center items-center"
                onPress={() => setSelected(item.id)}>
                <Text className={`text-xs ${item.id === selected ? 'text-black' : 'text-[#A5A7B9]'}`}>
                  {item.navigationTitle}
                </Text>
                {item.id === selected && (
                  <View className="w-full h-0.5 bg-black relative top-4" />
                )}
              </TouchableOpacity>
            ))}
          </View>
          <View className="w-full h-px bg-[#CED7DF]" />
        </View>
        <View className="px-6 flex-1">
          <>
            {selected === '1' && (
              <>
                <View className="pt-8 pb-6 flex-row justify-between items-center">
                  <Text className="font-semibold text-sm text-[#0D0E0F]">Today</Text>
                  <TouchableOpacity
                    onPress={handleOpenBottomSheet}
                    className="flex-row items-center gap-2">
                    <Text className="font-normal text-xs text-[#B5B5B5]">
                      {renderSelectedDate()}
                    </Text>
                    <Image source={require('../../../../assets/images/arrow-square-down.png')} />
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={[1, 2, 3, 4, 5, 6, 7, 8, 9]}
                  keyExtractor={(_, index) => index.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      className="bg-[#f5f5f580] mb-3 p-1.5 rounded-md flex-row justify-between items-center">
                      <View className="flex-row items-center gap-1.5">
                        <Image
                          className="h-[53px] w-[49px] rounded"
                          source={require('../../../../assets/images/food.png')}
                        />
                        <View className="gap-1.5">
                          <Text className="font-semibold text-xs text-[#292B2D]">Item name</Text>
                          <Text className="font-semibold text-xs text-[#91919F]">from Business name</Text>
                        </View>
                      </View>
                      <View className="gap-3">
                        <Text className="text-xs font-semibold text-[#00A423]">500 NGN</Text>
                        <Text className="text-xs font-semibold text-[#91919F]">09:30 PM</Text>
                      </View>
                    </TouchableOpacity>
                  )}
                  contentContainerStyle={{ paddingBottom: 20 }}
                  showsVerticalScrollIndicator={false}
                />
              </>
            )}
            {selected === '2' && (
              <>
                <View className="pt-8 pb-6 flex-row justify-between items-center">
                  <Text className="font-semibold text-sm text-[#0D0E0F]">Today</Text>
                  <TouchableOpacity
                    onPress={handleOpenBottomSheet}
                    className="flex-row items-center gap-2">
                    <Text className="font-normal text-xs text-[#B5B5B5]">
                      {renderSelectedDate()}
                    </Text>
                    <Image source={require('../../../../assets/images/arrow-square-down.png')} />
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={[1, 2, 3, 4]}
                  keyExtractor={(_, index) => index.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      className="bg-[#f5f5f580] mb-3 p-1.5 rounded-md flex-row justify-between items-center"
                      onPress={() => navigation.navigate('EarningDetail')}>
                      <View className="flex-row items-center gap-1.5">
                        <Image
                          className="h-[53px] w-[49px] rounded"
                          source={require('../../../../assets/images/food.png')}
                        />
                        <View className="gap-1.5">
                          <Text className="text-xs text-black tracking-wide">The post caption goes here</Text>
                        </View>
                      </View>
                      <View className="gap-3">
                        <Text className="text-xs font-semibold text-[#00A423]">7500 NGN</Text>
                      </View>
                    </TouchableOpacity>
                  )}
                  contentContainerStyle={{ paddingBottom: 20 }}
                  showsVerticalScrollIndicator={false}
                />
              </>
            )}
            {selected === '3' && (
              <>
                <View className="px-11 justify-center items-center h-full">
                  <Text className="font-regular text-center text-base text-black">
                    You are not yet eligible for Ads revenue. Check back later
                  </Text>
                </View>
              </>
            )}
          </>
        </View>
        <View className="px-2">
          <BottomSheetModal
            ref={bottomSheetModalRef}
            snapPoints={snapPoints}
            handleIndicatorStyle={{ display: 'none' }}
            backgroundStyle={{ backgroundColor: '#fff', marginHorizontal: 8, borderRadius: 12 }}>
            <View className="px-5">
              <View className="flex-row items-center justify-between bg-red">
                <View />
                <Text className="text-xs font-semibold text-black">Choose Date</Text>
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
    </BottomSheetModalProvider></Screen>
  );
};

export default Earning;
