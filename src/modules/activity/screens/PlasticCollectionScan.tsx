import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Icons from '../../../components/Icons';
import { useDispatch, useSelector } from 'react-redux';
import { setMatchedUser } from '../../../store/moments/momentsSlice';
import colors from '../../../theme/colors';
import { text } from '../../../theme/text';
import { width } from '../../../utils/helpers';

import { MomentsStackParamList } from '../../moments/MomentsStackNavigator';
import { userSelector } from '../../../store/auth/userSelectors';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import { useAgentScanMutation } from '../../../services/plastic/plastic.mutation';

const throttle = (func: any, delay: number) => {
  let throttling = false;

  return (...args: any) => {
    if (!throttling) {
      throttling = true;
      func(...args);
      setTimeout(() => {
        throttling = false;
      }, delay);
    }
  };
};

const PlasticCollectionScreen = () => {
  const dispatch = useDispatch();
  const { hasPermission, requestPermission } = useCameraPermission();
  const [sccannedQrCode, setScannedQrCode] = useState('');
  const isFocused = useIsFocused();
  const { navigate } = useNavigation<NavigationProp<any>>();
  const userData = useSelector(userSelector);
  const device = useCameraDevice('back');

  const agentScanMutation = useAgentScanMutation();

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, []);

  const sizes = { width: width - 56, height: width - 56 };

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: codes => {
      if (codes.length > 0 && codes[0].value) {
        const qrCodeData = codes[0].value;
        handleCodeScan(qrCodeData);
      }
    },
  });

  const handleCodeScan = useCallback(
    throttle((data: string) => {
      setScannedQrCode(data);
    }, 1000),
    []
  );

  useEffect(() => {
    requestPermission();
  }, []);

  return (
    <View className="flex-1">
      <View className="bg-black px-7 pb-6">
        <Header
          showBackIcon
          backIconColor="white"
          rightComponent={<View style={{ height: 50, width: 20 }} />}
          //           onPressRight={() => navigate('MomentsQrCode')}
        />
        <View
          style={sizes}
          className="overflow-hidden rounded-xl self-center mt-4 border-white border-b1"
        >
          {hasPermission && device ? (
            <Camera style={sizes} device={device} isActive={true} codeScanner={codeScanner} />
          ) : (
            <View className="items-center justify-center flex-1 mx-6">
              <Text className="text-center text-white text-[16px]">
                Camera not available or permission not granted
              </Text>
            </View>
          )}
        </View>
      </View>

      <View className="flex-1 justify-around">
        <View className="px-7 mt-8">
          <Text
            className={text({
              type: 'b34',
              class: 'text-center mb-3',
            })}
          >
            Plastic Collection
          </Text>
          <Text
            className={text({
              type: 'r15',
              class: 'text-center',
            })}
          >
            Scan the user's QR code to check and confirm their plastic drop off.
          </Text>
        </View>
        <View />
        <TouchableOpacity
          onPress={() => {
            agentScanMutation.mutate(
              {
                queryId: sccannedQrCode,
                agentId: userData.user?.plasticAgent?.agentId,
              },
              {
                onSuccess: ({ data }) => {
                  navigate('ModifyConfirmPlastic', { data });
                },
                onError: error => {
                  console.error(error);
                },
              }
            );
            // navigate('ModifyConfirmPlastic');
          }}
          style={{
            width: '40%',
            backgroundColor: '#ff9133',
            paddingVertical: 10,
            borderRadius: 30,
            justifyContent: 'center',
            alignItems: 'center',
            alignSelf: 'center',
          }}
        >
          <Text style={{ color: 'white', fontSize: 18, fontWeight: '500' }}>Scan code</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PlasticCollectionScreen;
