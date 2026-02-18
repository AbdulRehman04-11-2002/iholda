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
import CustomHeader from '../../../components/Header/CustomHeader';
import Screen from '../../../components/Screen';
import {
  useCommissionHistoryQuery,
  useCommissionSummaryQuery,
} from '../../../services/wallet/wallet.query';
import type { CommissionLedgerEntry, WalletTransaction } from '../../../types/WalletTypes';

type TimePeriod = 'today' | 'this_week' | 'this_month' | 'all';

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

const getTransaction = (item: CommissionLedgerEntry): WalletTransaction | null => {
  if (item?.transaction && typeof item.transaction === 'object') {
    return item.transaction;
  }
  return null;
};

const formatAmount = (value?: number) => {
  if (typeof value !== 'number' || Number.isNaN(value)) return '0';
  return value.toLocaleString();
};

const formatDate = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const maskUsername = (name?: string) => {
  if (!name) return '@****';
  if (name.length <= 3) return `@${name}***`;
  return `@${name.slice(0, 2)}${'*'.repeat(4)}`;
};

const isWithinPeriod = (date: Date, period: TimePeriod) => {
  if (period === 'all') return true;

  const now = new Date();

  if (period === 'today') {
    return (
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  }

  if (period === 'this_week') {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const day = today.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() + mondayOffset);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    return date >= startOfWeek && date < endOfWeek;
  }

  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
};

const Sales = () => {
  const [selectedButtonId, setSelectedButtonId] = React.useState('1');
  const [selectedPeriod, setSelectedPeriod] = React.useState<TimePeriod>('today');

  const {
    data: commissionHistory,
    isLoading: isHistoryLoading,
    isError: isHistoryError,
  } = useCommissionHistoryQuery(1, 10);
  const {
    data: commissionSummary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
  } = useCommissionSummaryQuery();

  const commissions = commissionHistory?.commissions ?? [];
  const currencyCode = commissions?.[0]?.currencyUnit ?? 'XOF';

  const filteredCommissions = React.useMemo(() => {
    return commissions.filter(item => {
      if (selectedPeriod === 'all') return true;

      const transaction = getTransaction(item);
      const rawDate = item?.creditedAt ?? item?.createdAt ?? transaction?.createdAt;
      if (!rawDate) return false;

      const date = new Date(rawDate);
      if (Number.isNaN(date.getTime())) return false;

      return isWithinPeriod(date, selectedPeriod);
    });
  }, [commissions, selectedPeriod]);

  const filteredCommissionTotal = React.useMemo(
    () =>
      filteredCommissions.reduce(
        (total, item) =>
          total + (typeof item?.commissionAmount === 'number' ? item.commissionAmount : 0),
        0
      ),
    [filteredCommissions]
  );

  const completedSalesCount =
    selectedPeriod === 'all' && !isSummaryError
      ? commissionSummary?.transactionCount ?? filteredCommissions.length
      : filteredCommissions.length;

  const completedNetCommission =
    selectedPeriod === 'all' && !isSummaryError
      ? commissionSummary?.netCommission ?? filteredCommissionTotal
      : filteredCommissionTotal;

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

          <View className="px-[24px]">
            <View className="pt-[12px]">
              {isSummaryLoading ? (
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
                    <Text className="text-black text-[24px] font-Regular">
                      {completedSalesCount}
                    </Text>
                  </View>
                  <View className="gap-[12px] items-end">
                    <Text className="text-black text-[12px] font-Regular">Net Commission</Text>
                    <Text className="text-black text-[24px] font-Regular">
                      {formatAmount(completedNetCommission)} {currencyCode}
                    </Text>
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
              <Text
                className="text-[#6B7280] font-medium text-[12.5px] tracking-[0.06px]"
                style={{ width: '38%' }}
              >
                ORDER DETAILS
              </Text>
              <Text
                className="text-[#6B7280] font-medium text-[12.5px] tracking-[0.06px]"
                style={{ width: '24%' }}
              >
                BUYER NAME
              </Text>
              <Text
                className="text-[#6B7280] font-medium text-[12.5px] tracking-[0.06px]"
                style={{ width: '22%' }}
              >
                COMMISSION
              </Text>
              <Text
                className="text-[#6B7280] font-medium text-[12.5px] tracking-[0.06px]"
                style={{ width: '16%' }}
              >
                DATE
              </Text>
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
            ) : filteredCommissions.length > 0 ? (
              filteredCommissions.map((item, index: number) => {
                const transaction = getTransaction(item);
                const itemInfo = transaction?.items?.[0];
                const orderLabel =
                  itemInfo?.name ??
                  item?.orderNumber ??
                  (transaction?.orderNumber != null
                    ? String(transaction.orderNumber)
                    : transaction?._id
                    ? `#${transaction._id.slice(-6)}`
                    : 'Order');
                const buyerName =
                  transaction?.buyerName ??
                  transaction?.buyer?.userName ??
                  transaction?.user?.userName;

                return (
                  <View
                    key={index}
                    className="px-[20px] py-[10px] flex-row items-center border-b border-[#F6F6F6]"
                  >
                    {/* Order Details */}
                    <View className="flex-row items-center" style={{ width: '38%' }}>
                      <Image
                        source={
                          itemInfo?.image
                            ? { uri: itemInfo.image }
                            : require('../../../../assets/images/chines-food.png')
                        }
                        style={styles.foodImage}
                      />
                      <Text
                        className="text-[#1F2937] text-[12.5px] font-Regular ml-[10px]"
                        numberOfLines={1}
                        style={{ flex: 1 }}
                      >
                        {orderLabel}
                      </Text>
                    </View>

                    {/* Buyer Name */}
                    <Text
                      className="text-[#1F2937] text-[14.5px] font-Regular"
                      style={{ width: '24%' }}
                    >
                      {maskUsername(buyerName)}
                    </Text>

                    {/* Commission */}
                    <Text
                      className="text-[#1F2937] text-[14.5px] font-Regular"
                      style={{ width: '22%' }}
                    >
                      {formatAmount(item?.commissionAmount)} {item?.currencyUnit ?? currencyCode}
                    </Text>

                    {/* Date */}
                    <Text
                      className="text-[#1F2937] text-[14.5px] font-medium"
                      style={{ width: '16%' }}
                      numberOfLines={1}
                    >
                      {formatDate(item?.creditedAt ?? item?.createdAt ?? transaction?.createdAt)}
                    </Text>
                  </View>
                );
              })
            ) : (
              <View className="flex-1 justify-center items-center py-[40px]">
                <Text className="text-[#A8A8A8] text-[14px]">No commissions yet</Text>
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
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#EEE',
  },
});
