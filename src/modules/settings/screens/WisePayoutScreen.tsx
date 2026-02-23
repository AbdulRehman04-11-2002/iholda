import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import axios from 'axios';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { toast } from 'sonner-native';
import CustomHeader from '../../../components/Header/CustomHeader';
import Screen from '../../../components/Screen';
import { getApiErrorMessage } from '../../../services/client/error';
import {
  useCreateWiseRecipientMutation,
  useResendWiseRecipientMutation,
} from '../../../services/wise/wise.mutation';
import {
  useWiseRecipientStatusQuery,
  useWiseWithdrawalsInfiniteQuery,
} from '../../../services/wise/wise.query';
import type { WiseWithdrawalHistoryItem } from '../../../types/WiseTypes';

const CARD_BORDER = '#D8EEE8';
const BRAND = '#1B5A5F';
const HISTORY_PAGE_SIZE = 10;

const isNotFoundStatus = (statusCode?: number) => statusCode === 404 || statusCode === 400;
const formatAmount = (amount: number, currency: string) =>
  `${currency} ${Number(amount).toLocaleString()}`;
const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '--';
  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
const getStatusBadgeStyles = (status: string) => {
  const normalized = status.toLowerCase();

  if (normalized === 'completed') {
    return { backgroundColor: '#ECFDF3', textColor: '#027A48' };
  }
  if (normalized === 'failed') {
    return { backgroundColor: '#FEF3F2', textColor: '#B42318' };
  }
  return { backgroundColor: '#FFFAEB', textColor: '#B54708' };
};

const WisePayoutScreen = ({ navigation }: any) => {
  const {
    data: recipientStatus,
    isLoading: isStatusLoading,
    isFetching: isStatusFetching,
    isError: hasStatusError,
    error: statusError,
    refetch: refetchStatus,
  } = useWiseRecipientStatusQuery();

  const statusCode = axios.isAxiosError(statusError) ? statusError.response?.status : undefined;
  const isRecipientMissing = !recipientStatus && (!hasStatusError || isNotFoundStatus(statusCode));
  const showFetchError = hasStatusError && !isNotFoundStatus(statusCode);
  const isWiseActive = recipientStatus?.active === true;
  const isSetupPending = Boolean(recipientStatus) && !recipientStatus?.active;

  const createRecipientMutation = useCreateWiseRecipientMutation();
  const resendSetupMutation = useResendWiseRecipientMutation();
  const {
    data: withdrawalsPages,
    isLoading: isWithdrawalsLoading,
    isError: hasWithdrawalsError,
    error: withdrawalsError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isRefetching: isWithdrawalsRefetching,
    refetch: refetchWithdrawals,
  } = useWiseWithdrawalsInfiniteQuery({
    enabled: isWiseActive,
    limit: HISTORY_PAGE_SIZE,
  });
  const withdrawals = useMemo(
    () => withdrawalsPages?.pages.flatMap(page => page.withdrawals) ?? [],
    [withdrawalsPages]
  );

  const handleCreateRecipient = useCallback(async () => {
    try {
      const result = await createRecipientMutation.mutateAsync(undefined);
      toast.success(result.message);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }, [createRecipientMutation]);

  const handleResendSetup = useCallback(async () => {
    try {
      const result = await resendSetupMutation.mutateAsync(undefined);
      toast.success(result.message);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }, [resendSetupMutation]);

  const handleRefreshStatus = useCallback(async () => {
    const result = await refetchStatus();
    if (result.data?.active) {
      await refetchWithdrawals();
    }
  }, [refetchStatus, refetchWithdrawals]);

  const handleLoadMoreWithdrawals = useCallback(() => {
    if (!isWiseActive || !hasNextPage || isFetchingNextPage || isWithdrawalsLoading) return;
    fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, isWiseActive, isWithdrawalsLoading]);

  const statusTitle = useMemo(() => {
    if (isStatusLoading) return 'Checking Wise status...';
    if (showFetchError) return 'Unable to fetch Wise status';
    if (isWiseActive) return 'Wise account connected';
    if (isSetupPending) return 'Complete your Wise setup';
    if (isRecipientMissing) return 'Wise account not created yet';
    return 'Wise setup';
  }, [isRecipientMissing, isSetupPending, isStatusLoading, isWiseActive, showFetchError]);

  const statusDescription = useMemo(() => {
    if (isStatusLoading) return 'Please wait while we verify your payout setup.';
    if (showFetchError) return getApiErrorMessage(statusError);
    if (isWiseActive) {
      return 'Your account is active. You can receive payouts through Wise.';
    }
    if (isSetupPending) {
      return 'Open the email from Wise and complete your bank details to activate cashout.';
    }
    return 'Create your Wise recipient once. We will email you to complete bank details.';
  }, [isSetupPending, isStatusLoading, isWiseActive, showFetchError, statusError]);

  const primaryAction = useMemo(() => {
    if (showFetchError) {
      return {
        label: 'Retry',
        onPress: handleRefreshStatus,
        loading: isStatusFetching,
        disabled: false,
      };
    }

    if (isWiseActive) {
      return {
        label: 'Continue to Withdraw',
        onPress: () => navigation.navigate('WiseWithdraw'),
        loading: false,
        disabled: false,
      };
    }

    if (isSetupPending) {
      return {
        label: 'Resend Setup Email',
        onPress: handleResendSetup,
        loading: resendSetupMutation.isPending,
        disabled: resendSetupMutation.isPending || createRecipientMutation.isPending,
      };
    }

    return {
      label: 'Create Wise Recipient',
      onPress: handleCreateRecipient,
      loading: createRecipientMutation.isPending,
      disabled: createRecipientMutation.isPending || resendSetupMutation.isPending,
    };
  }, [
    createRecipientMutation.isPending,
    handleCreateRecipient,
    handleRefreshStatus,
    handleResendSetup,
    isSetupPending,
    isStatusFetching,
    isWiseActive,
    navigation,
    resendSetupMutation.isPending,
    showFetchError,
  ]);

  const renderWithdrawalItem = useCallback(({ item }: { item: WiseWithdrawalHistoryItem }) => {
    const badge = getStatusBadgeStyles(item.status);

    return (
      <View
        className="rounded-2xl px-4 py-4 mb-3 bg-white"
        style={{ borderWidth: 1, borderColor: '#E7EAF0' }}
      >
        <View className="flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-[#111827] text-[14px] font-semibold">
              {formatAmount(item.amount, item.currency)}
            </Text>
            <Text className="text-[#6B7280] text-[11px] mt-1">{formatDate(item.createdAt)}</Text>
          </View>
          <View
            className="rounded-full px-3 py-1"
            style={{ backgroundColor: badge.backgroundColor }}
          >
            <Text
              className="text-[11px] font-semibold uppercase"
              style={{ color: badge.textColor }}
            >
              {item.status}
            </Text>
          </View>
        </View>

        {item.failureReason ? (
          <Text className="text-[#6B7280] text-[11px] mt-3 leading-[16px]">
            {item.failureReason}
          </Text>
        ) : null}
      </View>
    );
  }, []);

  const listHeader = useMemo(
    () => (
      <View>
        <View
          className="rounded-2xl px-4 py-5"
          style={{ backgroundColor: '#ECF7F4', borderWidth: 1, borderColor: CARD_BORDER }}
        >
          <View className="w-[44px] h-[44px] rounded-full bg-white items-center justify-center">
            <MaterialIcons name="account-balance" size={22} color={BRAND} />
          </View>
          <Text className="text-[#0D0E0F] text-[18px] font-semibold mt-3">Wise Payout Setup</Text>
          <Text className="text-[#6B7280] text-[12px] mt-2 leading-[18px]">
            Set up Wise once and use it for future cashouts. We will guide you by email for bank
            details verification.
          </Text>
        </View>

        <View
          className="rounded-2xl px-4 py-5 mt-4"
          style={{ borderWidth: 1, borderColor: '#E7EAF0', backgroundColor: '#FFFFFF' }}
        >
          <Text className="text-[#0D0E0F] text-[14px] font-semibold">{statusTitle}</Text>
          <Text className="text-[#6B7280] text-[12px] mt-1 leading-[18px]">
            {statusDescription}
          </Text>

          {isStatusLoading && (
            <View className="pt-4">
              <ActivityIndicator color={BRAND} />
            </View>
          )}

          {recipientStatus && (
            <View className="mt-4 rounded-xl bg-[#F8FAFC] px-3 py-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-[#6B7280] text-[11px]">Recipient ID</Text>
                <Text className="text-[#111827] text-[12px] font-semibold">
                  {recipientStatus.recipientId}
                </Text>
              </View>
              <View className="flex-row justify-between items-center mt-2">
                <Text className="text-[#6B7280] text-[11px]">Currency</Text>
                <Text className="text-[#111827] text-[12px] font-semibold">
                  {recipientStatus.currency || '--'}
                </Text>
              </View>
              <View className="flex-row justify-between items-center mt-2">
                <Text className="text-[#6B7280] text-[11px]">Status</Text>
                <Text
                  className={`text-[12px] font-semibold ${
                    recipientStatus.active ? 'text-[#00A423]' : 'text-[#D97706]'
                  }`}
                >
                  {recipientStatus.active ? 'Active' : 'Pending'}
                </Text>
              </View>
            </View>
          )}
        </View>
        {isWiseActive && (
          <View className="mt-5 mb-3">
            <Text className="text-[#0D0E0F] text-[14px] font-semibold">Withdrawal History</Text>
            <Text className="text-[#6B7280] text-[12px] mt-1">
              Recent Wise withdrawal attempts for your account.
            </Text>
          </View>
        )}
      </View>
    ),
    [isStatusLoading, isWiseActive, recipientStatus, statusDescription, statusTitle]
  );

  const listEmpty = useMemo(() => {
    if (!isWiseActive) return null;

    if (isWithdrawalsLoading) {
      return (
        <View className="py-8 items-center">
          <ActivityIndicator color={BRAND} />
        </View>
      );
    }

    if (hasWithdrawalsError) {
      return (
        <View
          className="rounded-2xl px-4 py-4 bg-white"
          style={{ borderWidth: 1, borderColor: '#FECACA' }}
        >
          <Text className="text-[#B42318] text-[12px]">{getApiErrorMessage(withdrawalsError)}</Text>
          <TouchableOpacity onPress={() => refetchWithdrawals()} className="pt-3">
            <Text className="text-[12px] font-semibold text-[#1b5a5f]">Retry loading history</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View
        className="rounded-2xl px-4 py-5 bg-white"
        style={{ borderWidth: 1, borderColor: '#E7EAF0' }}
      >
        <Text className="text-[#6B7280] text-[12px]">No withdrawals yet.</Text>
      </View>
    );
  }, [
    hasWithdrawalsError,
    isWiseActive,
    isWithdrawalsLoading,
    refetchWithdrawals,
    withdrawalsError,
  ]);

  const listFooter = useMemo(
    () =>
      isFetchingNextPage ? (
        <View className="py-3">
          <ActivityIndicator color={BRAND} />
        </View>
      ) : (
        <View className="h-4" />
      ),
    [isFetchingNextPage]
  );

  const isRefreshing = isStatusFetching || (isWiseActive && isWithdrawalsRefetching);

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
            centerComponent={
              <Text className="font-semibold text-base text-black">Wise Cashout</Text>
            }
          />
        </View>

        <FlatList
          data={isWiseActive ? withdrawals : []}
          keyExtractor={item => item.id || item._id}
          renderItem={renderWithdrawalItem}
          onEndReached={handleLoadMoreWithdrawals}
          onEndReachedThreshold={0.4}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={listEmpty}
          ListFooterComponent={listFooter}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefreshStatus}
              colors={[BRAND]}
              tintColor={BRAND}
            />
          }
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 190 }}
        />

        <View
          className="absolute bottom-0 left-0 right-0 bg-white px-6 pt-4 pb-8"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.12,
            shadowRadius: 6,
            elevation: 10,
          }}
        >
          <TouchableOpacity
            onPress={primaryAction.onPress}
            disabled={primaryAction.disabled}
            className={`rounded-[40px] py-[15px] items-center justify-center ${
              primaryAction.disabled ? 'bg-[#A7B8B5]' : 'bg-[#1b5a5f]'
            }`}
          >
            {primaryAction.loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-[14px] font-medium text-white">{primaryAction.label}</Text>
            )}
          </TouchableOpacity>

          {!showFetchError && !isWiseActive && (
            <TouchableOpacity
              onPress={handleRefreshStatus}
              disabled={isStatusFetching}
              className="items-center pt-3"
            >
              {isStatusFetching ? (
                <ActivityIndicator size="small" color={BRAND} />
              ) : (
                <Text className="text-[12px] text-[#1b5a5f] font-medium">
                  I completed setup, refresh status
                </Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Screen>
  );
};

export default WisePayoutScreen;
