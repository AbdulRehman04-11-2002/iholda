import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { Button, LogBox, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MainNavigator from './src/navigators/MainNavigator';
import { QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { store } from './src/store/store';
import { StripeProvider } from '@stripe/stripe-react-native';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

import { Toaster } from 'sonner-native';
import CustomErrorModal from './src/components/ErrorModal/errorModal';
import NetInfo from '@react-native-community/netinfo';
import { queryClient } from './src/query/queryClient';
import { initializeStorage } from './src/storage/storage';
import * as Sentry from '@sentry/react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { useFcmTokenManager } from './src/hooks/useFcmTokenManager';

Sentry.init({
  dsn: 'https://7bc920876dda70e558e47c8b4ff758e6@o4510455042801664.ingest.de.sentry.io/4510965695316048',

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // Enable Logs
  enableLogs: true,

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // spotlight: __DEV__,
});

export { storage } from './src/storage/storage';

LogBox.ignoreAllLogs();

const AppBootstrap = () => {
  useFcmTokenManager();
  return null;
};

const App = () => {
  const [networkErrorVisible, setNetworkErrorVisible] = React.useState(false);

  const checkNetworkStatus = async () => {
    const state = await NetInfo.fetch();
    setNetworkErrorVisible(!state.isConnected);
  };

  // Initialize MMKV storage early to ensure native modules are ready
  useEffect(() => {
    initializeStorage();
  }, []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setNetworkErrorVisible(!state.isConnected);
    });

    return unsubscribe;
  }, []);

  const content = (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BottomSheetModalProvider>
          <AppBootstrap />
          <View style={{ flex: 1 }}>
            <CustomErrorModal
              errorText="Please check your internet connection and try again."
              visible={networkErrorVisible}
              onClose={checkNetworkStatus}
              buttonTitle="Try Again"
            />
            <MainNavigator />
          </View>
        </BottomSheetModalProvider>
      </QueryClientProvider>
      <Toaster richColors />
    </Provider>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <StripeProvider
            publishableKey={
              'pk_test_51PflLsGgsyJfbTBtJLYui3LySsjDgkL6niAIfaJMuEgBjyf5gSKG2DHtvsGV95FSEZTeSipa5nHOVsFjXuLqVDLk006LsdF7cq'
            }
            merchantIdentifier="merchant.com.ihold.user"
            urlScheme="iholda"
          >
            {content}
          </StripeProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default Sentry.wrap(App);
