import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, ActivityIndicator, Platform, StyleSheet } from 'react-native';
import { PlatformPay, useStripe } from '@stripe/stripe-react-native';
import { STRIPE_APPLE_PAY_MERCHANT_COUNTRY_CODE } from '@env';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../services/client/error';
import { useCreatePaymentIntentMutation } from '../../../services/payments/payments.mutation';
import MoneyText from '../../../components/price/MoneyText';
import {
  getCurrencyFractionDigits,
  normalizeCurrencyCode,
  roundCurrencyAmount,
  toMinorCurrencyAmount,
} from '../../../utils/currency';

interface StripePaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (paymentReference?: string | null) => void;
  amount: number;
  currency: string;
  paymentMethod?: 'stripe' | 'apple_pay';
  fallbackAmount?: number;
  fallbackCurrency?: string;
}

const DEFAULT_APPLE_PAY_MERCHANT_COUNTRY_CODE = 'US';

const StripePaymentModal: React.FC<StripePaymentModalProps> = ({
  visible,
  onClose,
  onSuccess,
  amount,
  currency,
  paymentMethod = 'stripe',
  fallbackAmount,
  fallbackCurrency = 'USD',
}) => {
  const { initPaymentSheet, presentPaymentSheet, confirmPlatformPayPayment, isPlatformPaySupported } =
    useStripe();
  const createPaymentIntentMutation = useCreatePaymentIntentMutation();
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [currentAmount, setCurrentAmount] = useState(amount);
  const [currentCurrency, setCurrentCurrency] = useState(currency);
  const [paymentReference, setPaymentReference] = useState<string | null>(null);
  const isApplePay = paymentMethod === 'apple_pay';
  const applePayMerchantCountryCode =
    STRIPE_APPLE_PAY_MERCHANT_COUNTRY_CODE || DEFAULT_APPLE_PAY_MERCHANT_COUNTRY_CODE;

  const isCurrencyUnsupportedError = (message?: string) => {
    const normalized = String(message || '').toLowerCase();
    return (
      (normalized.includes('unsupported') && normalized.includes('currency')) ||
      normalized.includes('invalid currency') ||
      normalized.includes('currency is not supported')
    );
  };

  const getPlatformPayAmount = (paymentAmount: number, paymentCurrency: string) => {
    const fractionDigits = getCurrencyFractionDigits(paymentCurrency);
    return roundCurrencyAmount(paymentAmount, paymentCurrency).toFixed(fractionDigits);
  };

  const createPaymentIntent = async (paymentAmount: number, paymentCurrency: string) => {
    const normalizedAmount = roundCurrencyAmount(paymentAmount, paymentCurrency);
    const normalizedCurrency = normalizeCurrencyCode(paymentCurrency);
    const response = await createPaymentIntentMutation.mutateAsync({
      amount: toMinorCurrencyAmount(normalizedAmount, normalizedCurrency),
      currency: normalizedCurrency.toLowerCase(),
      ...(isApplePay ? { paymentMethod: 'apple_pay', platform: 'ios', type: 'Order Payment' } : {}),
    });

    const isSuccess =
      response?.status === true || response?.success === true || response?.code === 200;

    if (!isSuccess || !response.data?.clientSecret) {
      throw new Error(response.msg?.toString() || 'Failed to create payment intent');
    }

    return response.data;
  };

  useEffect(() => {
    if (!visible) {
      setPaymentReference(null);
      return;
    }

    const normalizedAmount = roundCurrencyAmount(amount, currency);
    setCurrentAmount(normalizedAmount);
    setCurrentCurrency(currency);
    setPaymentReference(null);

    if (isApplePay) {
      void initializeApplePay(normalizedAmount, currency);
    } else {
      void initializeCardPayment(normalizedAmount, currency);
    }
  }, [visible, amount, currency, isApplePay]);

  const initializeCardPayment = async (paymentAmount: number, paymentCurrency: string) => {
    try {
      const normalizedAmount = roundCurrencyAmount(paymentAmount, paymentCurrency);
      setInitializing(true);
      setLoading(true);

      console.log('Creating Stripe payment intent for amount:', normalizedAmount, paymentCurrency);

      const paymentIntent = await createPaymentIntent(normalizedAmount, paymentCurrency);
      setPaymentReference(paymentIntent.paymentIntentId);

      const { error } = await initPaymentSheet({
        merchantDisplayName: 'iHolda',
        paymentIntentClientSecret: paymentIntent.clientSecret,
        defaultBillingDetails: {
          name: 'Customer',
        },
        appearance: {
          colors: {
            primary: '#EF4444',
            background: '#ffffff',
            componentBackground: '#f3f4f6',
            componentBorder: '#e5e7eb',
            componentDivider: '#e5e7eb',
            primaryText: '#000000',
            secondaryText: '#6b7280',
            componentText: '#111827',
            placeholderText: '#9ca3af',
          },
          shapes: {
            borderRadius: 12,
            borderWidth: 1,
          },
        },
      });

      if (error) {
        console.error('Error initializing payment sheet:', error);
        throw new Error(error.message || 'Failed to initialize payment');
      }

      console.log('Payment sheet initialized successfully');
      setInitializing(false);
      setLoading(false);

      await presentCardPayment(paymentIntent.paymentIntentId);
    } catch (error: any) {
      console.error('Error initializing card payment:', error);
      if (
        isCurrencyUnsupportedError(error?.message) &&
        fallbackAmount != null &&
        paymentCurrency.toUpperCase() !== fallbackCurrency.toUpperCase()
      ) {
        toast.info(`Currency ${paymentCurrency.toUpperCase()} not supported. Falling back to USD.`);
        const normalizedFallbackAmount = roundCurrencyAmount(fallbackAmount, fallbackCurrency);
        setCurrentAmount(normalizedFallbackAmount);
        setCurrentCurrency(fallbackCurrency);
        return initializeCardPayment(normalizedFallbackAmount, fallbackCurrency);
      }
      toast.error(getApiErrorMessage(error));
      setInitializing(false);
      setLoading(false);
      onClose();
    }
  };

  const initializeApplePay = async (paymentAmount: number, paymentCurrency: string) => {
    try {
      const normalizedAmount = roundCurrencyAmount(paymentAmount, paymentCurrency);
      setInitializing(true);
      setLoading(true);

      if (Platform.OS !== 'ios') {
        throw new Error('Apple Pay is only available on iOS devices');
      }

      // const platformPaySupported = await isPlatformPaySupported();
      // if (!platformPaySupported) {
      //   throw new Error('Apple Pay is not available on this device');
      // }

      console.log('Creating Apple Pay payment intent for amount:', normalizedAmount, paymentCurrency);

      const paymentIntent = await createPaymentIntent(normalizedAmount, paymentCurrency);
      setPaymentReference(paymentIntent.paymentIntentId);
      setInitializing(false);

      const { error } = await confirmPlatformPayPayment(paymentIntent.clientSecret, {
        applePay: {
          merchantCountryCode: applePayMerchantCountryCode,
          currencyCode: normalizeCurrencyCode(paymentCurrency),
          cartItems: [
            {
              paymentType: PlatformPay.PaymentType.Immediate,
              label: 'iHolda',
              amount: getPlatformPayAmount(normalizedAmount, paymentCurrency),
            },
          ],
        },
      });

      if (error) {
        console.log('Apple Pay error:', error);
        if (error.code === 'Canceled') {
          console.log('Apple Pay cancelled by user');
          toast.info('Payment cancelled');
        } else {
          console.error('Error confirming Apple Pay payment:', error);
          toast.error(error.message || 'Apple Pay was not completed');
        }
        setLoading(false);
        onClose();
        return;
      }

      console.log('Apple Pay completed successfully');
      setLoading(false);
      onClose();
      onSuccess(paymentIntent.paymentIntentId);
    } catch (error: any) {
      console.error('Error initializing Apple Pay:', error);
      if (
        isCurrencyUnsupportedError(error?.message) &&
        fallbackAmount != null &&
        paymentCurrency.toUpperCase() !== fallbackCurrency.toUpperCase()
      ) {
        toast.info(`Currency ${paymentCurrency.toUpperCase()} not supported. Falling back to USD.`);
        const normalizedFallbackAmount = roundCurrencyAmount(fallbackAmount, fallbackCurrency);
        setCurrentAmount(normalizedFallbackAmount);
        setCurrentCurrency(fallbackCurrency);
        return initializeApplePay(normalizedFallbackAmount, fallbackCurrency);
      }
      toast.error(getApiErrorMessage(error));
      setInitializing(false);
      setLoading(false);
      onClose();
    }
  };

  const presentCardPayment = async (resolvedPaymentReference?: string | null) => {
    try {
      setLoading(true);

      const { error } = await presentPaymentSheet();

      if (error) {
        if (error.code === 'Canceled') {
          console.log('Payment cancelled by user');
          toast.info('Payment cancelled');
        } else {
          console.error('Error presenting payment sheet:', error);
          toast.error(error.message || 'Payment was not completed');
        }
        setLoading(false);
        onClose();
        return;
      }

      console.log('Payment completed successfully');
      setLoading(false);
      onClose();
      onSuccess(resolvedPaymentReference ?? paymentReference);
    } catch (error: any) {
      console.error('Error presenting payment sheet:', error);
      toast.error(getApiErrorMessage(error));
      setLoading(false);
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Processing Payment</Text>
          </View>

          <View style={styles.content}>
            <Text style={styles.amountText}>
              Amount:{' '}
              <MoneyText
                amount={currentAmount}
                currency={currentCurrency}
                style={styles.amountText}
              />
            </Text>

            {(initializing || loading) && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#EF4444" />
                <Text style={styles.loadingText}>
                  {initializing
                    ? isApplePay
                      ? 'Preparing Apple Pay...'
                      : 'Initializing payment...'
                    : isApplePay
                    ? 'Opening Apple Pay...'
                    : 'Processing...'}
                </Text>
              </View>
            )}
          </View>

          {!initializing && !loading && (
            <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '85%',
    maxWidth: 400,
  },
  header: {
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
  },
  content: {
    paddingVertical: 10,
  },
  amountText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 20,
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 14,
    color: '#666',
  },
  cancelButton: {
    marginTop: 15,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
});

export default StripePaymentModal;
