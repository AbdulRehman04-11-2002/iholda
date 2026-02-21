import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  ScrollView,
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
import { useWiseRecipientStatusQuery } from '../../../services/wise/wise.query';

const CARD_BORDER = '#D8EEE8';
const BRAND = '#1B5A5F';

const isNotFoundStatus = (statusCode?: number) => statusCode === 404 || statusCode === 400;

const WisePayoutScreen = ({ navigation }: any) => {
  const {
    data: recipientStatus,
    isLoading: isStatusLoading,
    isFetching: isStatusFetching,
    isError: hasStatusError,
    error: statusError,
    refetch: refetchStatus,
  } = useWiseRecipientStatusQuery();

  const createRecipientMutation = useCreateWiseRecipientMutation();
  const resendSetupMutation = useResendWiseRecipientMutation();

  const statusCode = axios.isAxiosError(statusError) ? statusError.response?.status : undefined;
  const isRecipientMissing = !recipientStatus && (!hasStatusError || isNotFoundStatus(statusCode));
  const showFetchError = hasStatusError && !isNotFoundStatus(statusCode);
  const isWiseActive = recipientStatus?.active === true;
  const isSetupPending = Boolean(recipientStatus) && !recipientStatus?.active;

  const handleCreateRecipient = useCallback(async () => {
    try {
      const result = await createRecipientMutation.mutateAsync();
      toast.success(result.message);
      await refetchStatus();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
      await refetchStatus();
    }
  }, [createRecipientMutation, refetchStatus]);

  const handleResendSetup = useCallback(async () => {
    try {
      const result = await resendSetupMutation.mutateAsync();
      toast.success(result.message);
      await refetchStatus();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
      await refetchStatus();
    }
  }, [refetchStatus, resendSetupMutation]);

  const handleRefreshStatus = useCallback(async () => {
    await refetchStatus();
  }, [refetchStatus]);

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
  }, [isRecipientMissing, isSetupPending, isStatusLoading, isWiseActive, showFetchError, statusError]);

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
            centerComponent={<Text className="font-semibold text-base text-black">Wise Cashout</Text>}
          />
        </View>

        <ScrollView
          className="px-6"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 190 }}
        >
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
            <Text className="text-[#6B7280] text-[12px] mt-1 leading-[18px]">{statusDescription}</Text>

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

          <View
            className="rounded-2xl px-4 py-5 mt-4"
            style={{ borderWidth: 1, borderColor: '#E7EAF0', backgroundColor: '#FFFFFF' }}
          >
            <Text className="text-[#0D0E0F] text-[14px] font-semibold">How It Works</Text>
            <Text className="text-[#6B7280] text-[12px] mt-2">1. Create your Wise recipient once.</Text>
            <Text className="text-[#6B7280] text-[12px] mt-1">
              2. Check your email and complete bank details.
            </Text>
            <Text className="text-[#6B7280] text-[12px] mt-1">
              3. Return here and refresh status to confirm activation.
            </Text>
          </View>
        </ScrollView>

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
