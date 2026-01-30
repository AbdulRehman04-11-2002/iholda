import {useEffect, useRef, useState} from 'react';
import {Text, View} from 'react-native';
import {
  NavigationProp,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import Button from '../../../components/Button';
import Header from '../../../components/Header/Header';
import {text} from '../../../theme/text';
import {width} from '../../../utils/helpers';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import {AgentPlasticStackParamList} from '../AgentPlasticNavigator';
import {useAppDispatch} from '../../../hooks/useAppDispatch';
import {
  setScannedPlastic,
  setUserPlasticAgent,
} from '../../../store/agentPlastic/agentPlasticSlice';
// import ErrorModal from 'components/ErrorModal';
import CustomErrorModal from '../../../components/ErrorModal/errorModal';
import { plasticApi } from '../../../api/plastic/plastic.api';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';

const AgentQRCodeScanScreen = () => {
  const isFocused = useIsFocused();
  const dispatch = useAppDispatch();
  const {navigate} =
    useNavigation<NavigationProp<AgentPlasticStackParamList>>();
  const {hasPermission, requestPermission} = useCameraPermission();
  const device = useCameraDevice('back');
  const [qrCode, setQrCode] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [errorText, setErrorText] = useState();
  const { user }: any = useSelector(userSelector);
  const plasticAgent = user?.plasticAgent?._id;
  const scanResult = useRef<
    {encrypted_data: string; query_id: string; plastic_id: string} | undefined
  >();

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, []);

  useEffect(() => {
    if (isFocused) {
      scanResult.current = undefined;
    }
  }, [isFocused]);

  const sizes = {width: width - 56, height: width - 56};

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: codes => {
      if (codes.length > 0 && codes[0].value) {
        const qrCodeData = codes[0].value;
        setQrCode(qrCodeData);
      }
    },
  });

  const handleContinuePress = async () => {
    try {
      if (!plasticAgent) {
        setErrorText('No plastic agent configured for this account.');
        setModalVisible(true);
        return;
      }

      const result: any = await plasticApi.agentScan({ queryId: qrCode, agentId: plasticAgent });
      if (result?.message === 'qr code verified') {
        dispatch(setScannedPlastic(result.data));
        dispatch(setUserPlasticAgent(result.data));
        navigate('AgentPlasticConfirmation', result.data);
        return result;
      }

      setErrorText('Try Again');
      setModalVisible(true);
    } catch (error: any) {
      setErrorText('Try Again');
      setModalVisible(true);
    }
  };

  return (
    <View className="flex-1">
      <View className="bg-black px-7 pb-6">
        <Header showBackIcon backIconColor="white" />
        <View
          className="overflow-hidden rounded-xl self-center mt-4 border-white border-b1"
          style={sizes}>
          {/* {permission?.granted && isFocused && ( */}
          {hasPermission && device ? (
            <Camera
              style={sizes}
              device={device}
              isActive={true}
              codeScanner={codeScanner}
            />
          ) : (
            <View className="items-center justify-center flex-1 mx-6">
              <Text className="text-center text-white text-[16px]">
                Camera not available or permission not granted
              </Text>
            </View>
          )}
        </View>
      </View>
      <View className="px-7 mt-8">
        <Text
          className={text({
            type: 'b26',
            class: 'text-center mb-3',
          })}>
          Plastic collection
        </Text>
        <Text
          className={text({
            type: 'r15',
            class: 'text-center',
          })}>
          Scan the user’s QR code to check and confirm their plastic drop off.
        </Text>
        <Button
          title="Scan Code"
          customContainer="bg-saffron mt-6"
          onPress={handleContinuePress}
        />
      </View>
      {/* <ErrorModal errorText={errorText} /> */}
      <CustomErrorModal
        errorText={errorText}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        buttonTitle="CLOSE"
      />
    </View>
  );
};

export default AgentQRCodeScanScreen;
