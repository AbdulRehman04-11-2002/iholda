import 'react-native-gesture-handler';
import { useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import MainNavigator from 'navigators/MainNavigator';
import { useLoadFonts } from 'hooks/useLoadFonts';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Provider } from 'react-redux';
import { store } from 'store/store';
import NetInfo from '@react-native-community/netinfo';
import Toast, { ToastConfig } from 'react-native-toast-message';
import { Modal, Text, View } from 'react-native';
import CustomErrorModal from 'components/ErrorModal/errorModal';
import { LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
LogBox.ignoreAllLogs();//Ignore all log notifications

SplashScreen.preventAutoHideAsync();
const queryClient = new QueryClient();

const toastConfig: ToastConfig = {

  /*
     create a completely new type - `tomatoToast`,
    building the layout from scratch.

    I can consume any custom `props` I want.
    They will be passed when calling the `show` method (see below)
  */
  appToast: ({ text1, text2 }) => (
    <View style={{  paddingHorizontal:40, backgroundColor: 'white', borderRadius:10, justifyContent:"center",alignItems:"center",
    paddingVertical:8,gap:5 }}>
      <Text style={{ fontSize: 14, fontWeight:"600",color:"black"}}>{text1}</Text>
      <Text style={{ fontSize: 14, fontWeight:"400",color:"black"}}>{text2}</Text>
    </View>
  )
};

export default function App() {
  const { loaded } = useLoadFonts();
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
    if (loaded) {
      setTimeout(() => {
        SplashScreen.hideAsync();
      }, 1000);
    }
  }, [loaded]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setNetworkErrorVisible(!state.isConnected);
    });
    checkNetworkStatus();
    return unsubscribe;
  }, []);

  if (!loaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1}}>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <CustomErrorModal
          errorText={'Please check your internet connection and try again.'}
          visible={networkErrorVisible}
          onClose={() => checkNetworkStatus()}
          buttonTitle="Try Again"
        />
        <MainNavigator />
      </QueryClientProvider>
      <Toast config={toastConfig} />
    </Provider>
    </GestureHandlerRootView>
  );
}
