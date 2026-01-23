import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { Text, View, LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RNBootSplash from 'react-native-bootsplash';

import MainNavigator from './src/navigators/MainNavigator';
// Re-enabling step by step
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { store } from './src/store/store';
import { StripeProvider } from '@stripe/stripe-react-native';

import Toast, { ToastConfig } from 'react-native-toast-message';
import CustomErrorModal from './src/components/ErrorModal/errorModal';
import NetInfo from '@react-native-community/netinfo';
import { createMMKV, MMKV } from 'react-native-mmkv';
import Contacts from 'react-native-contacts';
import { PERMISSIONS, request, RESULTS } from 'react-native-permissions';
import { Platform, PermissionsAndroid } from 'react-native';
import { notificationPermission } from './src/utils/permissions';
import Api from './src/services/Api';
import * as Sentry from '@sentry/react-native';

// Lazy initialization of MMKV to avoid runtime errors when native modules aren't ready
let _storageInstance: MMKV | null = null;
const getStorageInstance = (): MMKV => {
  if (!_storageInstance) {
    _storageInstance = createMMKV();
  }
  return _storageInstance;
};

// Export storage as a Proxy to maintain backward compatibility
export const storage = new Proxy({} as MMKV, {
  get: (_target, prop) => {
    const instance = getStorageInstance();
    // Handle 'delete' method explicitly since it's a reserved keyword
    if (prop === 'delete') {
      return (key: string) => (instance as any).delete(key);
    }
    const value = instance[prop as keyof MMKV];
    return typeof value === 'function' ? value.bind(instance) : value;
  },
}) as MMKV;

LogBox.ignoreAllLogs();

if (!__DEV__) {
  Sentry.init({
    dsn: 'https://9e53b213f02a9527b4a2e703b2ba9839@o4507367261143040.ingest.us.sentry.io/4507369993011200',
    tracesSampleRate: 1.0,
  });
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
    },
    mutations: {
      retry: 1,
    },
  },
});

const toastConfig: ToastConfig = {
  appToast: ({ text1, text2 }) => (
    <View
      style={{
        paddingHorizontal: 40,
        backgroundColor: 'white',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 8,
        gap: 5,
      }}
    >
      <Text style={{ fontSize: 14, fontWeight: '600', color: 'black' }}>
        {text1}
      </Text>
      <Text style={{ fontSize: 14, fontWeight: '400', color: 'black' }}>
        {text2}
      </Text>
    </View>
  ),
};

const App = () => {
  const [fcmToken, setFcmToken] = React.useState('');
  const [contactList, setContactList] = React.useState<any>();
  const [networkErrorVisible, setNetworkErrorVisible] = React.useState(false);


  const checkNetworkStatus = async () => {
    const state = await NetInfo.fetch();
    setNetworkErrorVisible(!state.isConnected);
  };

  // Initialize MMKV storage early to ensure native modules are ready
  useEffect(() => {
    getStorageInstance();
  }, []);

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const contacts = await Contacts.getAll();
        const phoneNumbers = contacts.flatMap(contact =>
          contact.phoneNumbers.map(phone => phone.number)
        );
        setContactList(phoneNumbers);
      } catch (e) {
        console.error('Error fetching contacts:', e);
      }
    };

    const requestContactPermission = async () => {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_CONTACTS
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          fetchContacts();
        }
      } else {
        const result = await request(PERMISSIONS.IOS.CONTACTS);
        if (result === RESULTS.GRANTED) {
          fetchContacts();
        }
      }
    };

    requestContactPermission();
    notificationPermission();

    const unsubscribe = NetInfo.addEventListener(state => {
      setNetworkErrorVisible(!state.isConnected);
    });

    // Fetch Stripe publishable key
    // const fetchStripeKey = async () => {
    //   try {
    //     const key = await Api.getStripePublishableKey();
    //     setStripePublishableKey(key);
    //     console.log(key, 'stripe publishable key');
    //   } catch (error) {
    //     console.error('Failed to fetch Stripe publishable key:', error);
    //     // Continue without Stripe if key fetch fails
    //   }
    // };
    // fetchStripeKey();

    return unsubscribe;
  }, []);

  const content = (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <CustomErrorModal
          errorText="Please check your internet connection and try again."
          visible={networkErrorVisible}
          onClose={checkNetworkStatus}
          buttonTitle="Try Again"
        />
        <MainNavigator fcmToken={fcmToken} contactList={contactList} />
      </QueryClientProvider>
      <Toast config={toastConfig} />
    </Provider>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
          <StripeProvider
            publishableKey={'pk_test_51PflLsGgsyJfbTBtJLYui3LySsjDgkL6niAIfaJMuEgBjyf5gSKG2DHtvsGV95FSEZTeSipa5nHOVsFjXuLqVDLk006LsdF7cq'}
            merchantIdentifier="merchant.com.ihold.user"
            urlScheme="iholda"
          >
            {content}
          </StripeProvider>
       
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default __DEV__ ? App : Sentry.wrap(App);
