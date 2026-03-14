import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Modal, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../services/client/error';
import {
  useInitiateKorapayPaymentMutation,
  useVerifyKorapayPaymentMutation,
} from '../../../services/payments/payments.mutation';
import MoneyText from '../../../components/price/MoneyText';
import { roundCurrencyAmount } from '../../../utils/currency';

const MAX_RETRIES = 10;
const RETRY_DELAY_MS = 3000;
const VERIFICATION_DELAY_MS = 1500;

interface KorapayPaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (paymentReference?: string | null) => void;
  amount: number;
  currency: string;
}

const KorapayPaymentModal: React.FC<KorapayPaymentModalProps> = ({
  visible,
  onClose,
  onSuccess,
  amount,
  currency,
}) => {
  const [initializing, setInitializing] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [paymentReference, setPaymentReference] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const hasCheckedRef = useRef(false);
  const retryCountRef = useRef(0);
  const webViewRef = useRef<WebView>(null);

  const initiateMutation = useInitiateKorapayPaymentMutation();
  const verifyMutation = useVerifyKorapayPaymentMutation();

  const resetState = useCallback(() => {
    setCheckoutUrl(null);
    setPaymentReference(null);
    setIsVerifying(false);
    setInitializing(false);
    setInitError(null);
    hasCheckedRef.current = false;
    retryCountRef.current = 0;
  }, []);

  const initializePayment = useCallback(async () => {
    try {
      const normalizedAmount = roundCurrencyAmount(amount, currency);
      setInitializing(true);

      const response = await initiateMutation.mutateAsync({
        amount: normalizedAmount,
        currency: currency.toUpperCase(),
        type: 'Order Payment',
      });

      if (response.statusCode !== 200) {
        throw new Error(response.message || 'Failed to initiate Korapay payment');
      }

      if (response.data?.status === false || response.data?.code) {
        throw new Error(
          typeof response.data?.data === 'string'
            ? response.data.data
            : response.data?.msg || 'Payment initialization failed'
        );
      }

      if (!response.data?.checkoutUrl) {
        throw new Error('Failed to get payment checkout URL');
      }

      setPaymentReference(response.data.reference ?? null);
      setCheckoutUrl(response.data.checkoutUrl!);
    } catch (error) {
      setInitError(getApiErrorMessage(error));
    } finally {
      setInitializing(false);
    }
  }, [amount, currency, initiateMutation]);

  useEffect(() => {
    if (visible) {
      resetState();
      initializePayment();
    } else {
      resetState();
    }
  }, [visible]);

  const checkPaymentStatus = useCallback(
    async (isRetry = false) => {
      if (!paymentReference) return;
      if (!isRetry && (isVerifying || hasCheckedRef.current)) return;

      if (isRetry && retryCountRef.current >= MAX_RETRIES) {
        setIsVerifying(false);
        toast.info('Payment verification is taking longer than expected.', {
          description: 'Please check your payment status manually or contact support.',
        });
        onClose();
        return;
      }

      try {
        setIsVerifying(true);
        if (!isRetry) hasCheckedRef.current = true;

        const response = await verifyMutation.mutateAsync(paymentReference);

        if (response?.status === true) {
          hasCheckedRef.current = true;
          setIsVerifying(false);
          onClose();
          onSuccess(paymentReference);
        } else if (response?.status === false) {
          hasCheckedRef.current = true;
          setIsVerifying(false);
          toast.error(
            response?.message?.trim() || 'Your payment was not completed. Please try again.'
          );
          onClose();
        } else {
          retryCountRef.current += 1;
          setTimeout(() => checkPaymentStatus(true), RETRY_DELAY_MS);
        }
      } catch (error) {
        retryCountRef.current += 1;
        if (retryCountRef.current < MAX_RETRIES) {
          setTimeout(() => checkPaymentStatus(true), RETRY_DELAY_MS);
        } else {
          setIsVerifying(false);
          toast.error('Unable to verify payment status.', {
            description: 'Please check your payment status manually or contact support.',
          });
          onClose();
        }
      }
    },
    [paymentReference, isVerifying, onClose, onSuccess, verifyMutation]
  );

  const isKorapayCallback = useCallback((url: string) => {
    const lower = url.toLowerCase();
    return (
      lower.includes('/korapay/callback') ||
      lower.includes('/korapay/verify') ||
      (lower.includes('/callback') && url.includes('reference'))
    );
  }, []);

  const isKorapayCheckoutDomain = useCallback((url: string) => {
    const lower = url.toLowerCase();
    return lower.includes('checkout.korapay.com') || lower.includes('test-checkout.korapay.com');
  }, []);

  const triggerVerification = useCallback(() => {
    setIsVerifying(true);
    webViewRef.current?.stopLoading();
    setTimeout(() => checkPaymentStatus(), VERIFICATION_DELAY_MS);
  }, [checkPaymentStatus]);

  const handleNavigationStateChange = useCallback(
    (navState: any) => {
      const url = navState.url || '';
      if (!url || !paymentReference || hasCheckedRef.current) return;

      const lower = url.toLowerCase();
      const isCallback = isKorapayCallback(url);
      const isSuccess = lower.includes('success') || lower.includes('verify');
      const leftCheckout = !isKorapayCheckoutDomain(url);

      if (isCallback || (isSuccess && leftCheckout)) {
        triggerVerification();
      }
    },
    [paymentReference, isKorapayCallback, isKorapayCheckoutDomain, triggerVerification]
  );

  const handleShouldStartLoad = useCallback(
    (request: any) => {
      const url = request.url || '';
      if (isKorapayCallback(url)) {
        if (!hasCheckedRef.current) triggerVerification();
        return false;
      }
      return true;
    },
    [isKorapayCallback, triggerVerification]
  );

  const renderLoadingState = (message: string) => (
    <View className="flex-1 items-center justify-center py-8">
      <ActivityIndicator size="large" color="#30C04F" />
      <Text className="mt-3 text-sm text-gray-500">{message}</Text>
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-2xl p-5" style={{ height: '90%' }}>
          <View className="flex-row justify-between items-center mb-5 pb-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-black">Complete Payment</Text>
            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 justify-center items-center"
            >
              <Text className="text-2xl text-gray-500">✕</Text>
            </TouchableOpacity>
          </View>

          <View className="flex-1 py-2">
            <Text className="text-lg font-semibold text-black text-center mb-5">
              Amount:{' '}
              <MoneyText
                amount={roundCurrencyAmount(amount, currency)}
                currency={currency}
                className="text-lg font-semibold text-black text-center"
              />
            </Text>

            {initializing ? (
              renderLoadingState('Initializing payment...')
            ) : initError ? (
              <View className="flex-1 items-center justify-center py-8">
                <Text className="text-base text-red-500 text-center mb-6 px-4">{initError}</Text>
                <TouchableOpacity
                  onPress={onClose}
                  className="bg-red-500 px-8 py-3 rounded-full"
                >
                  <Text className="text-white font-semibold text-base">Go Back</Text>
                </TouchableOpacity>
              </View>
            ) : isVerifying ? (
              renderLoadingState('Verifying payment...')
            ) : checkoutUrl ? (
              <View
                className="flex-1 rounded-xl overflow-hidden border border-gray-200"
                style={{ minHeight: 400 }}
              >
                <WebView
                  ref={webViewRef}
                  source={{ uri: checkoutUrl }}
                  className="flex-1"
                  onNavigationStateChange={handleNavigationStateChange}
                  onShouldStartLoadWithRequest={handleShouldStartLoad}
                  startInLoadingState
                  renderLoading={() => (
                    <View className="absolute inset-0 justify-center items-center bg-white">
                      <ActivityIndicator size="large" color="#30C04F" />
                    </View>
                  )}
                />
              </View>
            ) : (
              renderLoadingState('Preparing payment...')
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default KorapayPaymentModal;
