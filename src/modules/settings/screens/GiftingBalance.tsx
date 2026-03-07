import { View, Text, Image, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useSelector } from 'react-redux';
import Timer from '../../../../assets/svg/timer.svg';
import CowriesSvg from '../../../../assets/svg/Cowries.svg';
import CustomHeader from '../../../components/Header/CustomHeader';
import Icons from '../../../components/Icons';
import Screen from '../../../components/Screen';
import { useRewardLogsInfiniteQuery } from '../../../services/golive/golive.query';
import { userSelector } from '../../../store/auth/userSelectors';
import type { RewardLog } from '../../../services/golive/golive.api';

LocaleConfig.locales['en'] = {
  monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  monthNamesShort: ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'],
  dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};
LocaleConfig.defaultLocale = 'en';

const tabs = [
  { id: 'live', label: 'Live Gifts' },
  { id: 'post', label: 'Post Gifts' },
] as const;

const formatSelectedDate = (value: string) => {
  if (!value) return 'Select Date';
  const parsed = dayjs(value, 'YYYY-MM-DD', true);
  return parsed.isValid() ? parsed.format('DD-MMM') : 'Select Date';
};

const getHeading = (timestamp?: string) => {
  if (!timestamp) return 'Unknown date';
  const date = dayjs(timestamp);
  if (date.isSame(dayjs(), 'day')) return 'Today';
  if (date.isSame(dayjs().subtract(1, 'day'), 'day')) return 'Yesterday';
  return date.format('DD/MM/YYYY');
};

const GiftingBalance = ({ navigation }: any) => {
  const [selectedTab, setSelectedTab] = useState<(typeof tabs)[number]['id']>('live');
  const [selectedDate, setSelectedDate] = useState('');
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const { user } = useSelector(userSelector);

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useRewardLogsInfiniteQuery(10);

  const logs = useMemo(() => {
    const all = data?.pages.flatMap(page => page?.data?.logs ?? []) ?? [];
    const unique = new Map<string, RewardLog>();
    all.forEach(log => unique.set(log?._id ?? `${log?.streamId ?? 'log'}-${log?.timestamp ?? ''}`, log));
    return Array.from(unique.values())
      .filter(log => (selectedDate ? dayjs(log?.timestamp).format('YYYY-MM-DD') === selectedDate : true))
      .sort((a, b) => dayjs(b?.timestamp).valueOf() - dayjs(a?.timestamp).valueOf());
  }, [data, selectedDate]);

  const grouped = useMemo(() => {
    const map = new Map<string, RewardLog[]>();
    logs.forEach(log => {
      const key = getHeading(log?.timestamp);
      map.set(key, [...(map.get(key) ?? []), log]);
    });
    return Array.from(map.entries());
  }, [logs]);

  const formattedCowries = useMemo(
    () => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(Number(user?.cowries ?? 0)),
    [user?.cowries]
  );

  const openDate = useCallback(() => bottomSheetModalRef.current?.present(), []);
  const closeDate = useCallback(() => bottomSheetModalRef.current?.dismiss(), []);

  return (
    <Screen statusBarStyle="dark-content">
      <BottomSheetModalProvider>
        <View className="flex-1 bg-white">
          <View className="px-[15px]">
            <CustomHeader
              leftComponent={<View className="flex-row items-center"><MaterialIcons name="arrow-back-ios" color="#000" size={24} /><Text className="text-[17px] text-black tracking-[-0.43px] ml-[3px]">Back</Text></View>}
              onPressLeft={() => navigation.goBack()}
              showBackIcon={false}
              centerComponent={<Text className="font-semibold text-[16px] text-black">Gifting Balance</Text>}
              rightComponent={<TouchableOpacity onPress={() => navigation.navigate('HistoryScreen')}><Timer /></TouchableOpacity>}
            />
          </View>
          <View className="h-[1px] bg-[#E8E8EA]" />

          <ScrollView className="px-5" contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
            <View className="bg-[#F5F7F8] rounded-2xl py-6 px-5 mt-5 items-center">
              <View className="flex-row items-center">
                <CowriesSvg width={21} height={32} />
                <Text className="ml-2 text-[31px] font-bold text-black">{formattedCowries}</Text>
              </View>
              <Text className="mt-1 text-[12px] text-[#707070]">Available cowries</Text>
            </View>

            <View className="bg-[#F3F4F6] rounded-xl mt-5 p-1 flex-row">
              {tabs.map(tab => {
                const active = tab.id === selectedTab;
                return (
                  <TouchableOpacity key={tab.id} className={`flex-1 items-center justify-center rounded-[10px] py-[10px] ${active ? 'bg-white' : ''}`} onPress={() => setSelectedTab(tab.id)}>
                    <Text className={`text-[13px] ${active ? 'font-semibold text-black' : 'text-[#6E6E73]'}`}>{tab.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View className="flex-row items-center justify-between pt-6 pb-4">
              <Text className="text-[12px] text-[#A5A7AC]">{selectedDate ? dayjs(selectedDate).format('DD MMM YYYY') : 'Today'}</Text>
              <TouchableOpacity onPress={openDate} className="flex-row items-center">
                <Text className="text-[12px] text-[#6E6E73] mr-2">{formatSelectedDate(selectedDate)}</Text>
                <Image source={require('../../../../assets/images/arrow-square-down.png')} className="w-4 h-4" />
              </TouchableOpacity>
            </View>

            {selectedTab === 'post' ? (
              <View className="py-10 px-4 rounded-2xl border border-[#EBEBEF] items-center">
                <Text className="font-medium text-[13px] text-[#6E6E73]">Post gifts will appear here.</Text>
              </View>
            ) : isLoading ? (
              <View className="py-12 items-center"><ActivityIndicator color="#1b5a5f" /></View>
            ) : isError ? (
              <View className="py-10 px-4 rounded-2xl border border-[#EBEBEF] items-center">
                <Text className="font-medium text-[13px] text-[#6E6E73]">Unable to load live gifts</Text>
                <TouchableOpacity onPress={() => refetch()} className="mt-3 px-4 py-2 rounded-[8px] border border-[#D9D9D9]">
                  <Text className="text-[11px] font-semibold text-[#1b5a5f]">Retry</Text>
                </TouchableOpacity>
              </View>
            ) : grouped.length === 0 ? (
              <View className="py-10 px-4 rounded-2xl border border-[#EBEBEF] items-center">
                <Text className="font-medium text-[13px] text-[#6E6E73]">No live gifts found</Text>
              </View>
            ) : (
              <>
                {grouped.map(([heading, items]) => (
                  <View key={heading} className="mb-5">
                    <Text className="text-[12px] text-[#A5A7AC] mb-2 px-1">{heading}</Text>
                    <View className="bg-[#F8F9FB] rounded-2xl border border-[#EEF0F2] px-3 py-1">
                      {items.map((log, index) => {
                        const isLast = index === items.length - 1;
                        const amount = Number.isFinite(Number(log?.cowries)) ? Number(log?.cowries) : 0;
                        const title = log?.gift || 'Live stream gift';
                        const subtitle = log?.stream?.text || (log?.sender?.userName ? `From ${log.sender.userName}` : 'Live gift activity');
                        const time = log?.timestamp ? dayjs(log.timestamp).format('hh:mm A') : '--';
                        return (
                          <View key={log?._id ?? `${log?.streamId ?? 'reward'}-${index}`} className={`flex-row items-center justify-between py-3 ${!isLast ? 'border-b border-[#E8EAED]' : ''}`}>
                            <View className="flex-row items-center flex-1 pr-3">
                              {log?.sender?.photo ? (
                                <Image source={{ uri: log.sender.photo }} className="w-11 h-11 rounded-full bg-[#E9EAEC]" />
                              ) : (
                                <View className="w-11 h-11 rounded-full bg-[#D8DDE3] items-center justify-center">
                                  <Text className="text-[12px] font-semibold text-[#556070]">{(log?.sender?.userName?.[0] ?? 'U').toUpperCase()}</Text>
                                </View>
                              )}
                              <View className="ml-3 flex-1">
                                <Text numberOfLines={1} className="text-[13px] font-semibold text-[#1C1C1E]">{title}</Text>
                                <Text numberOfLines={1} className="text-[11px] text-[#8B8D92] mt-[2px]">{subtitle}</Text>
                              </View>
                            </View>
                            <View className="items-end">
                              <View className="flex-row items-center">
                                <CowriesSvg width={8} height={11} />
                                <Text className="ml-1 text-[11px] font-semibold text-[#00A423]">+{amount.toLocaleString()}</Text>
                              </View>
                              <Text className="text-[10px] text-[#A5A7AC] mt-1">{time}</Text>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                ))}

                {hasNextPage ? (
                  <TouchableOpacity onPress={() => fetchNextPage()} disabled={isFetchingNextPage} className="mt-1 py-[11px] rounded-[10px] border border-[#D9D9D9] items-center">
                    {isFetchingNextPage ? <ActivityIndicator color="#1b5a5f" /> : <Text className="text-[12px] font-semibold text-[#1b5a5f]">Load more</Text>}
                  </TouchableOpacity>
                ) : null}
              </>
            )}
          </ScrollView>

          <View style={{ paddingHorizontal: 8 }}>
            <BottomSheetModal
              ref={bottomSheetModalRef}
              snapPoints={['45%', '50%']}
              handleIndicatorStyle={{ display: 'none' }}
              backgroundStyle={{ backgroundColor: '#fff', marginHorizontal: 8, borderRadius: 12 }}
            >
              <View style={{ paddingHorizontal: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View />
                  <Text style={{ fontSize: 10, fontWeight: '600', color: 'black' }}>Choose Date</Text>
                  <TouchableOpacity onPress={closeDate}>
                    <Icons.CrossIcon height={20} />
                  </TouchableOpacity>
                </View>
                <Calendar
                  onDayPress={day => {
                    setSelectedDate(day.dateString);
                    closeDate();
                  }}
                  markedDates={{
                    [selectedDate]: {
                      selected: true,
                      disableTouchEvent: true,
                      selectedColor: '#1b5a5f',
                    },
                  }}
                />
              </View>
            </BottomSheetModal>
          </View>
        </View>
      </BottomSheetModalProvider>
    </Screen>
  );
};

export default GiftingBalance;
