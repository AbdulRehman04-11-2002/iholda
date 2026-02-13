import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import MainNavigator from './src/navigators/MainNavigator';
import { QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { store } from './src/store/store';
import { StripeProvider } from '@stripe/stripe-react-native';

import { Toaster } from 'sonner-native';
import CustomErrorModal from './src/components/ErrorModal/errorModal';
import NetInfo from '@react-native-community/netinfo';
import { notificationPermission } from './src/utils/permissions';
// import * as Sentry from '@sentry/react-native';
import { queryClient } from './src/query/queryClient';
import { initializeStorage } from './src/storage/storage';

export { storage } from './src/storage/storage';

LogBox.ignoreAllLogs();

const TOP_SAFE_AREA_DISABLED_ROUTES = new Set([
  'Feed',
  'ProductDetailScreen',
  'RestaurentDetail',
  'Profile',
  'OtherUserProfile',
  'OtherUserProfileMain',
]);

// if (!__DEV__) {
//   Sentry.init({
//     dsn: 'https://9e53b213f02a9527b4a2e703b2ba9839@o4507367261143040.ingest.us.sentry.io/4507369993011200',
//     tracesSampleRate: 1.0,
//   });
// }

const App = () => {
  const [networkErrorVisible, setNetworkErrorVisible] = React.useState(false);
  const [activeRouteName, setActiveRouteName] = React.useState<string | undefined>();

  const checkNetworkStatus = async () => {
    const state = await NetInfo.fetch();
    setNetworkErrorVisible(!state.isConnected);
  };

  // Initialize MMKV storage early to ensure native modules are ready
  useEffect(() => {
    initializeStorage();
  }, []);

  useEffect(() => {
    notificationPermission();

    const unsubscribe = NetInfo.addEventListener(state => {
      setNetworkErrorVisible(!state.isConnected);
    });

    return unsubscribe;
  }, []);

  const shouldDisableTopSafeArea = !!activeRouteName && TOP_SAFE_AREA_DISABLED_ROUTES.has(activeRouteName);

  const content = (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <SafeAreaView
          style={{ flex: 1, backgroundColor: 'white' }}
          edges={shouldDisableTopSafeArea ? ['left', 'right'] : ['top', 'left', 'right']}
        >
          <CustomErrorModal
            errorText="Please check your internet connection and try again."
            visible={networkErrorVisible}
            onClose={checkNetworkStatus}
            buttonTitle="Try Again"
          />
          <MainNavigator onRouteChange={setActiveRouteName} />
        </SafeAreaView>
      </QueryClientProvider>
      <Toaster richColors />
    </Provider>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StripeProvider
          publishableKey={
            'pk_test_51PflLsGgsyJfbTBtJLYui3LySsjDgkL6niAIfaJMuEgBjyf5gSKG2DHtvsGV95FSEZTeSipa5nHOVsFjXuLqVDLk006LsdF7cq'
          }
          merchantIdentifier="merchant.com.ihold.user"
          urlScheme="iholda"
        >
          {content}
        </StripeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default App;
