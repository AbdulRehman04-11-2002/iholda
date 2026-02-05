import React, { useState, useEffect, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { useMutation } from '@tanstack/react-query';
import { paymentsApi } from '../../../services/payments/payments.api';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../services/client/error';

interface PaystackPaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  amount: number;
  currency: string;
}

const PaystackPaymentModal: React.FC<PaystackPaymentModalProps> = ({
  visible,
  onClose,
  onSuccess,
  amount,
  currency,
}) => {
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [authorizationUrl, setAuthorizationUrl] = useState<string | null>(null);
  const [paymentReference, setPaymentReference] = useState<string | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [shouldHideWebView, setShouldHideWebView] = useState(false);
  const hasCheckedStatusRef = useRef(false);
  const retryCountRef = useRef(0);
  const maxRetries = 10; // Maximum number of retries (10 * 3 seconds = 30 seconds total)
  const retryDelay = 3000; // 3 seconds between retries
  const webViewRef = useRef<WebView>(null);
  const initiatePaystackMutation = useMutation({
    mutationFn: paymentsApi.initiatePaystackPayment,
  });
  const verifyPaystackMutation = useMutation({
    mutationFn: paymentsApi.verifyPaystackPayment,
  });

  useEffect(() => {
    if (visible) {
      hasCheckedStatusRef.current = false;
      setShouldHideWebView(false);
      retryCountRef.current = 0;
      initializePayment();
    } else {
      // Cleanup when modal closes
      setAuthorizationUrl(null);
      setPaymentReference(null);
      hasCheckedStatusRef.current = false;
      setShouldHideWebView(false);
      retryCountRef.current = 0;
    }
  }, [visible]);

  const initializePayment = async () => {
    try {
      setInitializing(true);
      setLoading(true);

      console.log('Initiating Paystack payment for amount:', amount, currency);

      // Initiate Paystack payment
      const response = await initiatePaystackMutation.mutateAsync({
        amount: Math.round(amount * 100), // Convert to cents/kobo
        currency: currency.toUpperCase(),
      });

      console.log('Paystack payment initiation response:', response);

      if (!response.statusCode || response.statusCode !== 200 || !response.data?.authorizationUrl) {
        throw new Error(response.message || 'Failed to initiate Paystack payment');
      }

      setPaymentReference(response.data.reference);
      setAuthorizationUrl(response.data.authorizationUrl);
      setInitializing(false);
      setLoading(false);
    } catch (error: any) {
      console.error('Error initializing Paystack payment:', error);
      toast.error(getApiErrorMessage(error));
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
        onSuccess();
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
              Amount: {amount.toLocaleString()} {currency.toUpperCase()}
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
            ) : (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Preparing payment...</Text>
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
});

export default PaystackPaymentModal;
