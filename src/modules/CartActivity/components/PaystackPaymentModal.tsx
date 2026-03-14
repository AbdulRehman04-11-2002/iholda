import React, { useState, useEffect, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../services/client/error';
import {
  useInitiatePaystackPaymentMutation,
  useVerifyPaystackPaymentMutation,
} from '../../../services/payments/payments.mutation';
import MoneyText from '../../../components/price/MoneyText';
import { roundCurrencyAmount } from '../../../utils/currency';

interface PaystackPaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (paymentReference?: string | null) => void;
  amount: number;
  currency: string;
  fallbackAmount?: number;
  fallbackCurrency?: string;
}

const PaystackPaymentModal: React.FC<PaystackPaymentModalProps> = ({
  visible,
  onClose,
  onSuccess,
  amount,
  currency,
  fallbackAmount,
  fallbackCurrency = 'USD',
}) => {
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [authorizationUrl, setAuthorizationUrl] = useState<string | null>(null);
  const [paymentReference, setPaymentReference] = useState<string | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [shouldHideWebView, setShouldHideWebView] = useState(false);
  const [initializationError, setInitializationError] = useState<string | null>(null);
  const [currentAmount, setCurrentAmount] = useState(amount);
  const [currentCurrency, setCurrentCurrency] = useState(currency);
  const hasCheckedStatusRef = useRef(false);
  const retryCountRef = useRef(0);
  const maxRetries = 10; // Maximum number of retries (10 * 3 seconds = 30 seconds total)
  const retryDelay = 3000; // 3 seconds between retries
  const webViewRef = useRef<WebView>(null);
  const initiatePaystackMutation = useInitiatePaystackPaymentMutation();
  const verifyPaystackMutation = useVerifyPaystackPaymentMutation();

  const isCurrencyUnsupportedError = (message?: string) => {
    const normalized = String(message || '').toLowerCase();
    return (
      (normalized.includes('unsupported') && normalized.includes('currency')) ||
      normalized.includes('invalid currency') ||
      normalized.includes('currency is not supported')
    );
  };

  const resolveInitializationErrorMessage = (response: any) => {
    const nestedDataMessage =
      typeof response?.data?.data === 'string' && response.data.data.trim().length
        ? response.data.data
        : undefined;

    const nestedMessage =
      typeof response?.data?.message === 'string' && response.data.message.trim().length
        ? response.data.message
        : typeof response?.data?.msg === 'string' && response.data.msg.trim().length
        ? response.data.msg
        : undefined;

    const topLevelMessage =
      typeof response?.message === 'string' && response.message.trim().length
        ? response.message
        : undefined;

    return nestedDataMessage ?? nestedMessage ?? topLevelMessage ?? 'Failed to initiate Paystack payment';
  };

  useEffect(() => {
    if (visible) {
      hasCheckedStatusRef.current = false;
      setShouldHideWebView(false);
      setInitializationError(null);
      retryCountRef.current = 0;
      const normalizedAmount = roundCurrencyAmount(amount, currency);
      setCurrentAmount(normalizedAmount);
      setCurrentCurrency(currency);
      initializePayment(normalizedAmount, currency);
    } else {
      // Cleanup when modal closes
      setAuthorizationUrl(null);
      setPaymentReference(null);
      hasCheckedStatusRef.current = false;
      setShouldHideWebView(false);
      setInitializationError(null);
      retryCountRef.current = 0;
    }
  }, [visible]);

  const initializePayment = async (paymentAmount: number, paymentCurrency: string) => {
    try {
      const normalizedAmount = roundCurrencyAmount(paymentAmount, paymentCurrency);
      setInitializing(true);
      setLoading(true);
      setInitializationError(null);

      console.log('Initiating Paystack payment for amount:', normalizedAmount, paymentCurrency);

      // Initiate Paystack payment
      const response = await initiatePaystackMutation.mutateAsync({
        amount: Math.round(normalizedAmount * 100), // Convert to cents/kobo
        currency: paymentCurrency.toUpperCase(),
      });
      const responseAny = response as any;

      console.log('Paystack payment initiation response:', response);

      const nestedStatus =
        typeof responseAny?.data?.status === 'boolean' ? responseAny.data.status : undefined;
      const hasAuthorizationUrl = typeof responseAny?.data?.authorizationUrl === 'string';
      const isInitSuccess =
        responseAny?.statusCode === 200 &&
        (nestedStatus === undefined ? hasAuthorizationUrl : nestedStatus);

      if (!isInitSuccess || !hasAuthorizationUrl) {
        const initErrorMessage = resolveInitializationErrorMessage(responseAny);
        if (
          isCurrencyUnsupportedError(initErrorMessage) &&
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
        setInitializationError(initErrorMessage);
        throw new Error(initErrorMessage);
      }

      setPaymentReference(responseAny.data.reference);
      setAuthorizationUrl(responseAny.data.authorizationUrl);
      setInitializing(false);
      setLoading(false);
    } catch (error: any) {
      console.error('Error initializing Paystack payment:', error);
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
      const resolvedErrorMessage = getApiErrorMessage(error);
      setInitializationError(resolvedErrorMessage);
      toast.error(resolvedErrorMessage);
      setInitializing(false);
      setLoading(false);
    }
  };

  const checkPaymentStatus = async (isRetry: boolean = false) => {
    if (!paymentReference) {
      console.log('Skipping status check: no paymentReference');
      return;
    }

    // Prevent multiple simultaneous checks (unless it's a retry)
    if (!isRetry && (isCheckingStatus || hasCheckedStatusRef.current)) {
      console.log('Skipping status check:', {
        isCheckingStatus,
        hasChecked: hasCheckedStatusRef.current,
      });
      return;
    }

    // Check retry limit
    if (isRetry && retryCountRef.current >= maxRetries) {
      console.log('Max retries reached, stopping status checks');
      setIsCheckingStatus(false);
      toast.info('Payment verification is taking longer than expected.', {
        description: 'Please check your payment status manually or contact support.',
      });
      onClose();
      return;
    }

    let statusResponse: any = null;
    let shouldStopChecking = false;

    try {
      setIsCheckingStatus(true);
      if (!isRetry) {
        hasCheckedStatusRef.current = true;
      }

      console.log(
        `Verifying payment for reference: ${paymentReference} (Attempt ${
          retryCountRef.current + 1
        })`
      );
      statusResponse = await verifyPaystackMutation.mutateAsync(paymentReference);
      console.log('Payment verification response:', JSON.stringify(statusResponse, null, 2));

      // Check the status from the new API response
      if (statusResponse?.status === true) {
        // Payment verified successfully
        console.log('Payment verified successfully, closing modal and placing order...');
        hasCheckedStatusRef.current = true; // Prevent further checks
        shouldStopChecking = true;
        setIsCheckingStatus(false);
        onClose();
        onSuccess(paymentReference);
        return;
      } else if (statusResponse?.status === false) {
        // Payment not successful
        console.log('Payment verification failed:', statusResponse.message);
        hasCheckedStatusRef.current = true; // Prevent further checks
        shouldStopChecking = true;
        setIsCheckingStatus(false);
        toast.error(
          typeof statusResponse?.message === 'string' && statusResponse.message.trim().length
            ? statusResponse.message
            : 'Your payment was not completed. Please try again.'
        );
        onClose();
        return;
      } else {
        // Unknown response format - retry
        console.log('Unknown response format, will retry. Full response:', statusResponse);
        retryCountRef.current += 1;
        setTimeout(() => {
          checkPaymentStatus(true); // Retry
        }, retryDelay);
        return;
      }
    } catch (error: any) {
      console.error('Error verifying payment:', error);
      // Retry on error
      retryCountRef.current += 1;
      if (retryCountRef.current < maxRetries) {
        setTimeout(() => {
          checkPaymentStatus(true); // Retry
        }, retryDelay);
      } else {
        setIsCheckingStatus(false);
        toast.error('Unable to verify payment status.', {
          description: 'Please check your payment status manually or contact support.',
        });
        onClose();
      }
    }
  };

  const handleWebViewNavigationStateChange = (navState: any) => {
    const url = navState.url || '';
    console.log('WebView URL:', url);

    // Check if URL indicates payment completion (Paystack callback URL)
    if (url && paymentReference && !hasCheckedStatusRef.current) {
      const urlLower = url.toLowerCase();

      // Check if URL is a Paystack callback URL
      // Pattern: https://cartpo.com/paystack/callback?trxref=...&reference=...
      const isCallbackUrl =
        urlLower.includes('/paystack/callback') ||
        (urlLower.includes('/callback') && (url.includes('trxref') || url.includes('reference')));

      // Also check for other success indicators
      const isSuccessIndicator = urlLower.includes('success') || urlLower.includes('verify');

      // Check if we've left the Paystack checkout domain
      const isNotCheckoutDomain =
        !urlLower.includes('checkout.paystack.com') && !urlLower.includes('standard.paystack.co');

      if (isCallbackUrl || (isSuccessIndicator && isNotCheckoutDomain)) {
        console.log('Payment callback detected, hiding WebView and checking status...');
        // Hide WebView immediately to prevent showing error pages
        setShouldHideWebView(true);
        // Stop WebView navigation
        if (webViewRef.current) {
          webViewRef.current.stopLoading();
        }
        // Small delay to ensure backend has processed the payment
        setTimeout(() => {
          checkPaymentStatus();
        }, 1500);
      }
    }
  };

  const handleShouldStartLoadWithRequest = (request: any) => {
    const url = request.url || '';
    const urlLower = url.toLowerCase();

    // Prevent loading callback URLs - we'll handle status check instead
    if (
      urlLower.includes('/paystack/callback') ||
      (urlLower.includes('/callback') && (url.includes('trxref') || url.includes('reference')))
    ) {
      console.log('Preventing WebView from loading callback URL:', url);
      if (!hasCheckedStatusRef.current) {
        setShouldHideWebView(true);
        setTimeout(() => {
          checkPaymentStatus();
        }, 1500);
      }
      return false; // Prevent navigation
    }

    return true; // Allow navigation
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Complete Payment</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <Text style={styles.amountText}>
              Amount:{' '}
              <MoneyText amount={currentAmount} currency={currentCurrency} style={styles.amountText} />
            </Text>

            {initializing ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Initializing payment...</Text>
              </View>
            ) : isCheckingStatus || shouldHideWebView ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Verifying payment...</Text>
              </View>
            ) : authorizationUrl ? (
              <View style={styles.webViewContainer}>
                <WebView
                  ref={webViewRef}
                  source={{ uri: authorizationUrl }}
                  style={styles.webView}
                  onNavigationStateChange={handleWebViewNavigationStateChange}
                  onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
                  startInLoadingState={true}
                  renderLoading={() => (
                    <View style={styles.webViewLoading}>
                      <ActivityIndicator size="large" color="#007AFF" />
                    </View>
                  )}
                />
              </View>
            ) : initializationError ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.errorText}>{initializationError}</Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => initializePayment(currentAmount, currentCurrency)}
                >
                  <Text style={styles.retryButtonText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.loadingContainer}>
                {loading ? <ActivityIndicator size="large" color="#007AFF" /> : null}
                <Text style={styles.loadingText}>
                  {loading ? 'Preparing payment...' : 'Unable to prepare payment.'}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '90%',
    height: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  closeButton: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    color: '#666',
  },
  content: {
    flex: 1,
    paddingVertical: 10,
  },
  amountText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 20,
    textAlign: 'center',
  },
  webViewContainer: {
    flex: 1,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    minHeight: 400,
  },
  webView: {
    flex: 1,
  },
  webViewLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 30,
    flex: 1,
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    fontSize: 14,
    color: '#D92D20',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 14,
    paddingHorizontal: 16,
  },
  retryButton: {
    borderWidth: 1,
    borderColor: '#D0D5DD',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  retryButtonText: {
    color: '#344054',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default PaystackPaymentModal;
