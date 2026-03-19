import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useStripe } from '@stripe/stripe-react-native';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../services/client/error';
import { useCreatePaymentIntentMutation } from '../../../services/payments/payments.mutation';
import MoneyText from '../../../components/price/MoneyText';
import { roundCurrencyAmount } from '../../../utils/currency';

interface StripePaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (paymentReference?: string | null) => void;
  amount: number;
  currency: string;
  fallbackAmount?: number;
  fallbackCurrency?: string;
}

const StripePaymentModal: React.FC<StripePaymentModalProps> = ({
  visible,
  onClose,
  onSuccess,
  amount,
  currency,
  fallbackAmount,
  fallbackCurrency = 'USD',
}) => {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const createPaymentIntentMutation = useCreatePaymentIntentMutation();
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [currentAmount, setCurrentAmount] = useState(amount);
  const [currentCurrency, setCurrentCurrency] = useState(currency);
  const [paymentReference, setPaymentReference] = useState<string | null>(null);

  const isCurrencyUnsupportedError = (message?: string) => {
    const normalized = String(message || '').toLowerCase();
    return (
      (normalized.includes('unsupported') && normalized.includes('currency')) ||
      normalized.includes('invalid currency') ||
      normalized.includes('currency is not supported')
    );
  };

  useEffect(() => {
    if (visible) {
      const normalizedAmount = roundCurrencyAmount(amount, currency);
      setCurrentAmount(normalizedAmount);
      setCurrentCurrency(currency);
      setPaymentReference(null);
      initializePayment(normalizedAmount, currency);
    } else {
      setPaymentReference(null);
    }
  }, [visible, amount, currency]);

  const initializePayment = async (paymentAmount: number, paymentCurrency: string) => {
    try {
      const normalizedAmount = roundCurrencyAmount(paymentAmount, paymentCurrency);
      setInitializing(true);
      setLoading(true);

      console.log('Creating payment intent for amount:', normalizedAmount, paymentCurrency);

      // Create payment intent
      const response = await createPaymentIntentMutation.mutateAsync({
        amount: Math.round(normalizedAmount * 100), // Convert to cents
        currency: paymentCurrency.toLowerCase(),
      });

      console.log('Payment intent response:', response);

      if (!response.status || !response.data?.clientSecret) {
        const message = response.msg?.toString();
        if (
          isCurrencyUnsupportedError(message) &&
          fallbackAmount != null &&
          paymentCurrency.toUpperCase() !== fallbackCurrency.toUpperCase()
        ) {
          toast.info(
            `Currency ${paymentCurrency.toUpperCase()} not supported. Falling back to USD.`
          );
          const normalizedFallbackAmount = roundCurrencyAmount(fallbackAmount, fallbackCurrency);
          setCurrentAmount(normalizedFallbackAmount);
          setCurrentCurrency(fallbackCurrency);
          return initializePayment(normalizedFallbackAmount, fallbackCurrency);
        }
        throw new Error(response.msg?.toString() || 'Failed to create payment intent');
      }

      const { clientSecret, paymentIntentId } = response.data;
      setPaymentReference(paymentIntentId);

      // Initialize the payment sheet
      const { error } = await initPaymentSheet({
        merchantDisplayName: 'iHolda',
        paymentIntentClientSecret: clientSecret,
        defaultBillingDetails: {
          name: 'Customer',
        },
        appearance: {
          colors: {
            primary: '#EF4444', // Red color matching your app theme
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

      // Present the payment sheet
      await presentPayment(paymentIntentId);
    } catch (error: any) {
      console.error('Error initializing payment:', error);
      if (
        isCurrencyUnsupportedError(error?.message) &&
        fallbackAmount != null &&
        paymentCurrency.toUpperCase() !== fallbackCurrency.toUpperCase()
      ) {
        toast.info(`Currency ${paymentCurrency.toUpperCase()} not supported. Falling back to USD.`);
        const normalizedFallbackAmount = roundCurrencyAmount(fallbackAmount, fallbackCurrency);
        setCurrentAmount(normalizedFallbackAmount);
        setCurrentCurrency(fallbackCurrency);
        return initializePayment(normalizedFallbackAmount, fallbackCurrency);
      }
      toast.error(getApiErrorMessage(error));
      setInitializing(false);
      setLoading(false);
      onClose();
    }
  };

  const presentPayment = async (resolvedPaymentReference?: string | null) => {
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

      // Payment completed successfully
      console.log('Payment completed successfully');
      setLoading(false);
      onClose();

      // Call success callback to place the order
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
                  {initializing ? 'Initializing payment...' : 'Processing...'}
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
