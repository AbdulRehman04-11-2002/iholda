import 'react-native-gesture-handler';
import { useEffect, useState } from 'react';
import MainNavigator from './src/navigators/MainNavigator';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Provider } from 'react-redux';
import { store } from './src/store/store';
import NetInfo from '@react-native-community/netinfo';
import Toast, { ToastConfig } from 'react-native-toast-message';
import { Modal, Platform, Text, View } from 'react-native';
import CustomErrorModal from './src/components/ErrorModal/errorModal';
import { LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { MMKV } from 'react-native-mmkv';
export const storage = new MMKV();
LogBox.ignoreAllLogs(); //Ignore all log notifications
import messaging from '@react-native-firebase/messaging';
import * as Sentry from '@sentry/react-native';
import { notificationPermission } from './src/utils/permissions';
import MaintenanceModal from './src/components/MaintenanceModal';

{
  !__DEV__ &&
    Sentry.init({
      dsn: 'https://9e53b213f02a9527b4a2e703b2ba9839@o4507367261143040.ingest.us.sentry.io/4507369993011200',
      tracesSampleRate: 1.0,
    });
}
const queryClient = new QueryClient();

const toastConfig: ToastConfig = {
  /*
     create a completely new type - `tomatoToast`,
    building the layout from scratch.
    I can consume any custom `props` I want.
    They will be passed when calling the `show` method (see below)
  */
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
      }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: 'black' }}>{text1}</Text>
      <Text style={{ fontSize: 14, fontWeight: '400', color: 'black' }}>{text2}</Text>
    </View>
  ),
};

const App = () => {
  const [fcmToken, setFcmToken] = useState('');
  useEffect(() => {
    notificationPermission();
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      console.log('Message handled in the background!', remoteMessage);
    });
  }, []);
  const [networkErrorVisible, setNetworkErrorVisible] = useState(false);

  const checkNetworkStatus = async () => {
    try {
      const state = await NetInfo.fetch();
      setNetworkErrorVisible(!state.isConnected);
    } catch (error) {
      console.error('Failed to check network status:', error);
    }
  };

  useEffect(() => {
    notificationPermission();
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      console.log('Message handled in the background!', remoteMessage);
    });

    const fetchAndLogToken = async () => {
      const fcmToken = await messaging().getToken();
      if (fcmToken) {
        setFcmToken(fcmToken);
        console.log('Your Firebase Token is:', fcmToken);
      } else {
        setFcmToken('1234567');
        console.log('Failed to get FCM token');
      }
    };

    fetchAndLogToken();

    const unsubscribe = NetInfo.addEventListener(state => {
      setNetworkErrorVisible(!state.isConnected);
    });

    return unsubscribe;
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <CustomErrorModal
            errorText={'Please check your internet connection and try again.'}
            visible={networkErrorVisible}
            onClose={() => checkNetworkStatus()}
            buttonTitle="Try Again"
          />
          <MainNavigator fcmToken={fcmToken} />
        </QueryClientProvider>
        <Toast config={toastConfig} />
      </Provider>
    </GestureHandlerRootView>
  );
};

const EnvBasedApp = __DEV__ ? App : Sentry.wrap(App);

export default EnvBasedApp;
