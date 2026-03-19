import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import React from 'react';
import dayjs from 'dayjs';
import CustomHeader from '../../../components/Header/CustomHeader';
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
  WalletTransactionUser,
} from '../../../types/WalletTypes';
import MoneyText from '../../../components/price/MoneyText';

type TimePeriod = 'today' | 'this_week' | 'this_month' | 'all';
type CommissionStatusTab = 'pending' | 'credited';

const buttonText: { id: string; text: string; timePeriod: TimePeriod }[] = [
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
    timePeriod: 'all',
  },
];

const statusTabs: { key: CommissionStatusTab; label: string }[] = [
  {
    key: 'pending',
    label: 'Pending Orders',
  },
  {
    key: 'credited',
    label: 'Completed Orders',
  },
];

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

const getUserName = (value?: string | WalletTransactionUser | null) => {
  if (value && typeof value === 'object') {
    return value.userName ?? undefined;
  }
  return undefined;
};

const maskUsername = (name?: string) => {
  if (!name) return '@****';
  if (name.length <= 3) return `@${name}***`;
  return `@${name.slice(0, 3)}${'*'.repeat(4)}`;
};

const getDateRangeForPeriod = (period: TimePeriod): CommissionHistoryFilters => {
  if (period === 'all') {
    return {};
  }

  const now = dayjs();

  if (period === 'today') {
    return {
      startDate: now.startOf('day').toISOString(),
      endDate: now.endOf('day').toISOString(),
    };
  }

  if (period === 'this_week') {
    const today = now.startOf('day');
    const day = today.day();
    const mondayOffset = day === 0 ? -6 : 1 - day;
    const weekStart = today.add(mondayOffset, 'day').startOf('day');

    return {
      startDate: weekStart.toISOString(),
      endDate: weekStart.add(6, 'day').endOf('day').toISOString(),
    };
  }

  return {
    startDate: now.startOf('month').toISOString(),
    endDate: now.endOf('month').toISOString(),
  };
};

const Sales = () => {
  const [selectedButtonId, setSelectedButtonId] = React.useState('1');
  const [selectedPeriod, setSelectedPeriod] = React.useState<TimePeriod>('today');
  const [selectedStatusTab, setSelectedStatusTab] = React.useState<CommissionStatusTab>('pending');
  const commissionHistoryFilters = React.useMemo(
    () => ({
      ...getDateRangeForPeriod(selectedPeriod),
      status: selectedStatusTab,
    }),
    [selectedPeriod, selectedStatusTab]
  );

  const {
    data: commissionHistory,
    isLoading: isHistoryLoading,
    isError: isHistoryError,
  } = useCommissionHistoryQuery(1, 10, commissionHistoryFilters);
  const {
    data: commissionSummary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
  } = useCommissionSummaryQuery(selectedPeriod === 'all');

  const commissions = commissionHistory?.commissions ?? [];
  const currencyCode = commissions?.[0]?.currencyUnit ?? 'XOF';
  const isPendingTab = selectedStatusTab === 'pending';

  const filteredCommissionTotal = React.useMemo(
    () =>
      commissions.reduce(
        (total, item) =>
          total + (typeof item?.commissionAmount === 'number' ? item.commissionAmount : 0),
        0
      ),
    [commissions]
  );

  const salesCount = commissionHistory?.pagination?.totalItems ?? commissions.length;

  const summaryCommissionAmount =
    selectedPeriod === 'all' && !isSummaryError
      ? isPendingTab
        ? commissionSummary?.totalPending ?? filteredCommissionTotal
        : commissionSummary?.netCommission ?? filteredCommissionTotal
      : filteredCommissionTotal;
  const showSummaryLoading = selectedPeriod === 'all' && isSummaryLoading;

  return (
    <Screen statusBarStyle="dark-content">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="flex-1 bg-white">
          {/* Header */}
          <View className="px-[20px]">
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

          <View className="px-[20px] pt-[12px]">
            <View className="rounded-[16px] border border-[#E8E6E3] bg-white p-[10px] flex-row">
              {statusTabs.map(tab => {
                const isActive = tab.key === selectedStatusTab;

                return (
                  <TouchableOpacity
                    key={tab.key}
                    onPress={() => setSelectedStatusTab(tab.key)}
                    className={`flex-1 rounded-[14px] py-[14px] items-center justify-center ${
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
          </View>

          <View className="px-[24px]">
            <View className="pt-[12px]">
              {showSummaryLoading ? (
                <View
                  style={styles.statsCard}
                  className="rounded-[12px] border border-[#D4F4FF] p-[24px] flex-row justify-center items-center"
                >
                  <ActivityIndicator color="#035244" />
                </View>
              ) : (
                <View
                  style={styles.statsCard}
                  className="rounded-[12px] border border-[#D4F4FF] p-[24px] flex-row justify-between items-center"
                >
                  <View className="flex-1 gap-[12px]">
                    <Text className="text-black text-[12px] font-Regular">Number of Sales</Text>
                    <Text className="text-black text-[24px] font-Regular">{salesCount}</Text>
                  </View>
                  <View className="gap-[12px] items-end">
                    <Text className="text-black text-[12px] font-Regular">
                      {isPendingTab ? 'Pending Comission' : 'Net Commission'}
                    </Text>
                    <MoneyText
                      amount={summaryCommissionAmount}
                      sourceCurrency={currencyCode}
                      className="text-black text-[24px] font-Regular"
                    />
                  </View>
                </View>
              )}
            </View>

            {/* Time Period Buttons */}
            <View className="pt-[16px]">
              <FlatList
                data={buttonText}
                keyExtractor={item => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => {
                  const isSelected = item.id === selectedButtonId;
                  return (
                    <View className="mr-2">
                      <TouchableOpacity
                        onPress={() => {
                          setSelectedButtonId(item.id);
                          setSelectedPeriod(item.timePeriod);
                        }}
                        style={[
                          styles.periodButton,
                          isSelected ? styles.periodButtonActive : styles.periodButtonInactive,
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
              <View style={[styles.column, styles.orderColumn]}>
                <Text className="text-[#6B7280] font-medium text-[12.5px] tracking-[0.06px]">
                  ORDER DETAILS
                </Text>
              </View>
              <View style={[styles.column, styles.buyerColumn]}>
                <Text className="text-[#6B7280] font-medium text-[12.5px] tracking-[0.06px]">
                  BUYER NAME
                </Text>
              </View>
              <View style={[styles.column, styles.commissionColumn]}>
                <Text
                  className="text-[#6B7280] font-medium text-[12.5px] tracking-[0.06px]"
                  style={styles.commissionHeaderText}
                >
                  COMMISSION
                </Text>
              </View>
            </View>

            {/* Table Rows */}
            {isHistoryLoading ? (
              <View className="flex-1 justify-center items-center py-[40px]">
                <ActivityIndicator color="#035244" />
              </View>
            ) : isHistoryError ? (
              <View className="flex-1 justify-center items-center py-[40px]">
                <Text className="text-[#A8A8A8] text-[14px]">Unable to load commissions</Text>
              </View>
            ) : commissions.length > 0 ? (
              commissions.map(item => {
                const transaction = getTransaction(item);
                const order = getOrder(item, transaction);
                const itemInfo = order?.items?.[0];
                const orderLabel =
                  itemInfo?.name ??
                  item?.orderNumber ??
                  (order?.orderNumber != null
                    ? String(order.orderNumber)
                    : item?._id
                    ? `#${item._id.slice(-6)}`
                    : 'Order');
                const merchantName =
                  item?.merchant && typeof item.merchant === 'object'
                    ? item.merchant.userName ?? undefined
                    : undefined;
                const buyerName =
                  transaction?.buyerName ??
                  getUserName(transaction?.buyer) ??
                  getUserName(transaction?.user) ??
                  getUserName(order?.user) ??
                  item?.liveSeller?.userName ??
                  merchantName;
                const imageUri = itemInfo?.photo ?? itemInfo?.image;

                return (
                  <View
                    key={item?._id ?? item?.id ?? orderLabel}
                    style={styles.tableRow}
                    className="px-[20px] border-b border-[#F6F6F6]"
                  >
                    {/* Order Details */}
                    <View style={[styles.column, styles.orderColumn]}>
                      <View style={styles.orderDetailsContainer}>
                        <Image
                          source={
                            imageUri
                              ? { uri: imageUri }
                              : require('../../../../assets/images/chines-food.png')
                          }
                          style={styles.foodImage}
                          resizeMode="cover"
                        />
                        <Text
                          className="text-[#1F2937] text-[12.5px] font-Regular"
                          numberOfLines={1}
                          style={styles.orderLabelText}
                        >
                          {orderLabel}
                        </Text>
                      </View>
                    </View>

                    {/* Buyer Name */}
                    <View style={[styles.column, styles.buyerColumn]}>
                      <Text
                        className="text-[#1F2937] text-[14px] font-Regular"
                        numberOfLines={1}
                        style={styles.buyerNameText}
                      >
                        {maskUsername(buyerName)}
                      </Text>
                    </View>

                    {/* Commission */}
                    <View style={[styles.column, styles.commissionColumn]}>
                      <MoneyText
                        amount={item?.commissionAmount}
                        sourceCurrency={item?.currencyUnit ?? currencyCode}
                        numberOfLines={1}
                        className="text-[#1F2937] text-[14px] font-Regular"
                        style={styles.commissionText}
                      />
                    </View>
                  </View>
                );
              })
            ) : (
              <View className="flex-1 justify-center items-center py-[40px]">
                <Text className="text-[#A8A8A8] text-[14px]">
                  {isPendingTab ? 'No pending orders yet' : 'No completed orders yet'}
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </Screen>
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
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EEE',
  },
  tableRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  column: {
    justifyContent: 'center',
  },
  orderColumn: {
    flex: 1.7,
    paddingRight: 12,
  },
  buyerColumn: {
    flex: 1.05,
    paddingRight: 8,
  },
  commissionColumn: {
    flex: 1,
    alignItems: 'flex-end',
  },
  orderDetailsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 10,
  },
  orderLabelText: {
    flex: 1,
  },
  buyerNameText: {
    width: '100%',
  },
  commissionHeaderText: {
    textAlign: 'right',
  },
  commissionText: {
    textAlign: 'right',
  },
});
