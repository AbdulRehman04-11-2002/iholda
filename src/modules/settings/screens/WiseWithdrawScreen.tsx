import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { toast } from 'sonner-native';
import CustomHeader from '../../../components/Header/CustomHeader';
import AppKeyboardAvoidView from '../../../components/AppKeyboardAvoidView';
import { KeyboardStickyFooter } from '../../../components/keyboard';
import Screen from '../../../components/Screen';
import { getApiErrorMessage } from '../../../services/client/error';
import { useWiseWithdrawMutation } from '../../../services/wise/wise.mutation';

const BRAND = '#1B5A5F';
const CURRENCY = 'XOF';

const sanitizeAmountInput = (value: string) => {
  const normalized = value.replace(',', '.');
  if (/^\d*\.?\d{0,2}$/.test(normalized)) {
    return normalized;
  }
  return null;
};

const WiseWithdrawScreen = ({ navigation }: any) => {
  const [amountInput, setAmountInput] = useState('');
  const withdrawMutation = useWiseWithdrawMutation();

  const parsedAmount = useMemo(() => Number(amountInput), [amountInput]);
  const isAmountValid = Number.isFinite(parsedAmount) && parsedAmount > 0;

  const onChangeAmount = useCallback((value: string) => {
    const sanitized = sanitizeAmountInput(value);
    if (sanitized !== null) {
      setAmountInput(sanitized);
    }
  }, []);

  const handleWithdraw = useCallback(async () => {
    if (!isAmountValid) {
      toast.error('Enter a valid amount');
      return;
    }

    try {
      const result = await withdrawMutation.mutateAsync({
        amount: parsedAmount,
        currency: CURRENCY,
      });
      toast.success(result.message);
      navigation.goBack();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }, [isAmountValid, navigation, parsedAmount, withdrawMutation]);

  return (
    <Screen statusBarStyle="dark-content">
      <AppKeyboardAvoidView style={{ backgroundColor: 'white' }}>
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
                <Text className="font-semibold text-base text-black">Withdraw Cash</Text>
              }
            />
          </View>

          <View className="flex-1 px-6 pt-4">
            <View
              className="rounded-2xl px-4 py-5"
              style={{ backgroundColor: '#ECF7F4', borderWidth: 1, borderColor: '#D8EEE8' }}
            >
              <Text className="text-[#0D0E0F] text-[16px] font-semibold">Enter amount</Text>
              <Text className="text-[#6B7280] text-[12px] mt-2 leading-[18px]">
                Submit your withdrawal request in {CURRENCY}. If your balance is insufficient, we
                will show the exact backend error.
              </Text>

              <View className="mt-4 rounded-xl border border-[#D7DFE8] px-4 py-3 flex-row items-center bg-white">
                <Text className="text-[#1F2937] text-[15px] font-medium mr-3">{CURRENCY}</Text>
                <View className="w-[1px] h-[20px] bg-[#E5E7EB] mr-3" />
                <TextInput
                  value={amountInput}
                  onChangeText={onChangeAmount}
                  placeholder="0.00"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="decimal-pad"
                  className="flex-1 text-[16px] text-[#111827] py-0"
                />
              </View>
            </View>
          </View>

          <KeyboardStickyFooter>
            <View
              className="bg-white px-6 pt-4 pb-8"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -2 },
                shadowOpacity: 0.12,
                shadowRadius: 6,
                elevation: 10,
              }}
            >
              <TouchableOpacity
                onPress={handleWithdraw}
                disabled={!isAmountValid || withdrawMutation.isPending}
                className={`rounded-[40px] py-[15px] items-center justify-center ${
                  !isAmountValid || withdrawMutation.isPending ? 'bg-[#A7B8B5]' : 'bg-[#1b5a5f]'
                }`}
              >
                {withdrawMutation.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-[14px] font-medium text-white">Withdraw</Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardStickyFooter>
        </View>
      </AppKeyboardAvoidView>
    </Screen>
  );
};

export default WiseWithdrawScreen;
