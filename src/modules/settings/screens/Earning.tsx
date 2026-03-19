import { View, Text, TouchableOpacity, Image, FlatList, ActivityIndicator } from 'react-native';
import React, { useMemo, useCallback, useState } from 'react';
import dayjs from 'dayjs';
import CustomHeader from '../../../components/Header/CustomHeader';
import Modal from 'react-native-modal';
import Icons from '../../../components/Icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Screen from '../../../components/Screen';
import {
  useCommissionHistoryQuery,
  useCommissionSummaryQuery,
} from '../../../services/wallet/wallet.query';
import type {
  CommissionHistoryFilters,
  CommissionLedgerEntry,
  WalletCommissionOrder,
  WalletTransaction,
} from '../../../types/WalletTypes';
import MoneyText from '../../../components/price/MoneyText';

type EarningStatusTab = 'pending' | 'credited';

const earningStatusTabs: { key: EarningStatusTab; label: string }[] = [
  {
    key: 'pending',
    label: 'Pending Orders',
  },
  {
    key: 'credited',
    label: 'Completed Orders',
  },
];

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

const getTransaction = (item: CommissionLedgerEntry): WalletTransaction | null => {
  if (item?.transaction && typeof item.transaction === 'object') {
    return item.transaction;
  }
  return null;
};

const getOrder = (
  item: CommissionLedgerEntry,
  transaction: WalletTransaction | null
): WalletCommissionOrder | WalletTransaction | null => {
  if (item?.order && typeof item.order === 'object') {
    return item.order;
  }
  return transaction;
};

const getMerchantName = (item: CommissionLedgerEntry) => {
  if (item?.merchant && typeof item.merchant === 'object' && item.merchant.userName) {
    return item.merchant.userName;
  }

  if (item?.liveSeller && typeof item.liveSeller === 'object' && item.liveSeller.userName) {
    return item.liveSeller.userName;
  }

  return undefined;
};

const getHistoryFiltersForDate = (selectedDate: string): CommissionHistoryFilters => {
  const targetDate = dayjs(selectedDate, 'YYYY-MM-DD', true);
  if (!targetDate.isValid()) {
    return {};
  }

  return {
    startDate: targetDate.startOf('day').toISOString(),
    endDate: targetDate.endOf('day').toISOString(),
  };
};

const formatTime = (value?: string | null) => {
  if (!value) return '--';
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format('hh:mm A') : '--';
};

const Earning = ({ navigation }: any) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [isDateModalVisible, setIsDateModalVisible] = useState(false);
  const [selectedStatusTab, setSelectedStatusTab] = useState<EarningStatusTab>('credited');
  const commissionHistoryFilters = useMemo(
    () => ({
      ...(selectedDate ? getHistoryFiltersForDate(selectedDate) : {}),
      status: selectedStatusTab,
    }),
    [selectedDate, selectedStatusTab]
  );

  const {
    data: commissionHistory,
    isLoading: isHistoryLoading,
    isError: isHistoryError,
  } = useCommissionHistoryQuery(1, 20, commissionHistoryFilters);

  const {
    data: commissionSummary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
  } = useCommissionSummaryQuery();

  const handleOpenDateModal = useCallback(() => {
    setIsDateModalVisible(true);
  }, []);

  const handleCloseDateModal = useCallback(() => {
    setIsDateModalVisible(false);
  }, []);

  const handleDayPress = useCallback((day: { dateString: string }) => {
    setSelectedDate(day.dateString);
    setIsDateModalVisible(false);
  }, []);

  const commissions = commissionHistory?.commissions ?? [];
  const currencyCode = commissions?.[0]?.currencyUnit ?? 'XOF';
  const isPendingTab = selectedStatusTab === 'pending';
  const filteredCommissionTotal = useMemo(
    () =>
      commissions.reduce(
        (total, item) =>
          total + (typeof item?.commissionAmount === 'number' ? item.commissionAmount : 0),
        0
      ),
    [commissions]
  );
  const totalEarnings = !isSummaryError
    ? isPendingTab
      ? commissionSummary?.totalPending ?? filteredCommissionTotal
      : commissionSummary?.netCommission ?? filteredCommissionTotal
    : filteredCommissionTotal;
  const listHeading = selectedDate ? dayjs(selectedDate).format('DD MMM YYYY') : 'Today';

  const renderSelectedDate = () => {
    if (!selectedDate) return 'Select Date';
    const parsedDate = dayjs(selectedDate, 'YYYY-MM-DD', true);
    return parsedDate.isValid() ? parsedDate.format('DD-MMM') : 'Select Date';
  };

  return (
    <Screen statusBarStyle="dark-content">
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
            centerComponent={<Text className="font-semibold text-base text-black">Earnings</Text>}
          />
        </View>
        <View className="py-10">
          <View className="justify-center items-center gap-4">
            <Text className="text-base text-black">
              {isPendingTab ? 'Pending Comission' : 'Total earnings'}
            </Text>
            {isSummaryLoading ? (
              <ActivityIndicator color="#30c04f" />
            ) : (
              <MoneyText
                amount={totalEarnings}
                sourceCurrency={currencyCode}
                className="text-xl font-semibold text-[#30c04f]"
              />
            )}
          </View>
        </View>
        <View className="px-6 flex-1">
          <View className="rounded-[16px] border border-[#E8E6E3] bg-white p-[6px] flex-row">
            {earningStatusTabs.map(tab => {
              const isActive = tab.key === selectedStatusTab;

              return (
                <TouchableOpacity
                  key={tab.key}
                  onPress={() => setSelectedStatusTab(tab.key)}
                  className={`flex-1 rounded-[12px] py-[10px] items-center justify-center ${
                    isActive ? 'bg-[#035244]' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`font-medium text-[14px] ${
                      isActive ? 'text-white' : 'text-[#A8A8A8]'
                    }`}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View className="pt-8 pb-6 flex-row justify-between items-center">
            <Text className="font-semibold text-sm text-[#0D0E0F]">{listHeading}</Text>
            <TouchableOpacity onPress={handleOpenDateModal} className="flex-row items-center gap-2">
              <Text className="font-normal text-xs text-[#B5B5B5]">{renderSelectedDate()}</Text>
              <Image source={require('../../../../assets/images/arrow-square-down.png')} />
            </TouchableOpacity>
          </View>
          {isHistoryLoading ? (
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator color="#30c04f" />
            </View>
          ) : isHistoryError ? (
            <View className="flex-1 justify-center items-center">
              <Text className="text-xs text-[#91919F]">Unable to load commissions</Text>
            </View>
          ) : (
            <FlatList
              data={commissions}
              keyExtractor={(item, index) =>
                item?._id ??
                item?.id ??
                `${item?.orderNumber ?? 'commission'}-${item?.createdAt ?? index}`
              }
              renderItem={({ item }: { item: CommissionLedgerEntry }) => {
                const transaction = getTransaction(item);
                const order = getOrder(item, transaction);
                const itemInfo = order?.items?.[0];
                const merchantName = getMerchantName(item);
                const orderLabel =
                  itemInfo?.name ??
                  item?.orderNumber ??
                  (order?.orderNumber != null ? String(order.orderNumber) : 'Order');
                const commissionTime = formatTime(
                  item?.creditededAt ?? item?.createdAt ?? order?.createdAt ?? transaction?.createdAt
                );
                const imageUri = itemInfo?.photo ?? itemInfo?.image;

                return (
                  <View className="bg-[#f5f5f580] mb-3 p-1.5 rounded-md flex-row justify-between items-center">
                    <View className="flex-row items-center gap-1.5 flex-1 mr-2">
                      <Image
                        className="h-[53px] w-[49px] rounded"
                        source={
                          imageUri
                            ? { uri: imageUri }
                            : require('../../../../assets/images/food.png')
                        }
                      />
                      <View className="gap-1.5 flex-1">
                        <Text className="font-semibold text-xs text-[#292B2D]" numberOfLines={1}>
                          {orderLabel}
                        </Text>
                        <Text className="font-semibold text-xs text-[#91919F]" numberOfLines={1}>
                          {merchantName ? `from ${merchantName}` : 'Sales commission'}
                        </Text>
                      </View>
                    </View>
                    <View className="gap-3 items-end">
                      <MoneyText
                        amount={item?.commissionAmount}
                        sourceCurrency={item?.currencyUnit ?? currencyCode}
                        className="text-xs font-semibold text-[#00A423]"
                      />
                      <Text className="text-xs font-semibold text-[#91919F]">{commissionTime}</Text>
                    </View>
                  </View>
                );
              }}
              ListEmptyComponent={
                <View className="pt-8 items-center">
                  <Text className="text-xs text-[#91919F]">
                    {isPendingTab ? 'No pending orders found' : 'No completed orders found'}
                  </Text>
                </View>
              }
              contentContainerStyle={{ paddingBottom: 120 }}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
        <View
          className="absolute bottom-0 left-0 right-0 bg-white px-[24px] pt-[16px] pb-[30px]"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.18,
            shadowRadius: 4,
            elevation: 8,
          }}
        >
          <TouchableOpacity
            onPress={() => navigation.navigate('WisePayout')}
            className="bg-[#1b5a5f] py-[15px] px-[50px] rounded-[40px] justify-center items-center"
          >
            <Text className="font-medium text-[14px] text-white">Cash out</Text>
          </TouchableOpacity>
        </View>
        <Modal
          isVisible={isDateModalVisible}
          onBackdropPress={handleCloseDateModal}
          onBackButtonPress={handleCloseDateModal}
          style={{ justifyContent: 'center', alignItems: 'center', margin: 0 }}
        >
          <View className="bg-white rounded-[12px] p-4 w-[88%]">
            <View className="flex-row items-center justify-between">
              <View />
              <Text className="text-xs font-semibold text-black">Choose Date</Text>
              <TouchableOpacity onPress={handleCloseDateModal}>
                <Icons.CrossIcon height={20} />
              </TouchableOpacity>
            </View>
            <Calendar
              onDayPress={handleDayPress}
              maxDate={dayjs().format('YYYY-MM-DD')}
              markedDates={{
                ...(selectedDate
                  ? {
                      [selectedDate]: {
                        selected: true,
                        disableTouchEvent: true,
                        selectedColor: '#035244',
                      },
                    }
                  : {}),
              }}
            />
          </View>
        </Modal>
      </View>
    </Screen>
  );
};

export default Earning;
