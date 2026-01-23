import { useCallback, useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Alert,
  ScrollView,
  Text,
  View,
  ActivityIndicator,
  AppState,
  Image,
  TouchableOpacity,
} from 'react-native';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Icons from '../../../components/Icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import Api from '../../../services/Api';
import { resetState, setMatchedUser } from '../../../store/moments/momentsSlice';
import colors from '../../../theme/colors';
import { text } from '../../../theme/text';
import { width } from '../../../utils/helpers';

import MeetupAndJobButtons from '../../moments/components/MeetupAndJobButtons';
import { MomentsStackParamList } from '../../moments/MomentsStackNavigator';
import { PostMomentsResponse } from '../../../types/MomentsTypes';
import {
  Camera,
  Code,
  useCameraDevice,
  useCameraFormat,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import { modalInitialState, showModal } from '../../../store/modal/modalSlice';
import LocationErrorMOdal from '../../moments/components/LocationErrorModal';
import { useUserUpdateActions } from '../hooks/useUserUpdateActions';
import { userSelector } from '../../../store/auth/userSelectors';
import TrialModalCard from '../components/TrialCardModal';

const throttle = (func: any, delay: number) => {
  let throttling = false;

  return (...args: any[]) => {
    if (!throttling) {
      throttling = true;
      func(...args);
      setTimeout(() => {
        throttling = false;
      }, delay);
    }
  };
};

const sizes = { width: width - 56, height: width - 56 };

const ScanDiscountCode = () => {
  const dispatch = useDispatch();
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const { user } = useSelector(userSelector);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isError, setIsErrror] = useState(false);
  const isFocused = useIsFocused();
  const [isActive, setIsActive] = useState(false);
  const [errorModal, setErrorModal] = useState<boolean>(false);
  const [errorMessages, setErrorMessages] = useState('');
  console.log('🚀 ~ MomentsQrScanScreen ~ errorMessage:', errorMessages);
  const { navigate } = useNavigation<NavigationProp<MomentsStackParamList>>();
  const { handleLocationPress } = useUserUpdateActions();
  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, []);

  const closeModal = () => {
    dispatch(showModal(modalInitialState));
    setIsErrror(false);
  };

  const { mutate, isLoading } = useMutation({
    mutationFn: Api.postMeetup,
    onError: async (error: any) => {
      setIsErrror(true);
      console.log('🚀 ~ onError: ~ error:', error);

      let errorMessage = 'An unknown error occurred';

      try {
        // Attempt to parse the error as JSON
        const errorObject = JSON.parse(error?.message || '');
        errorMessage = errorObject?.message || errorMessage;
      } catch (parseError) {
        // Handle parsing error if necessary
        console.error('Error parsing JSON:', parseError);
      }

      errorMessage = errorMessage?.toLowerCase().includes('location mismatch')
        ? "Your location must be close to the other user's location. Please make sure you're nearby and try again."
        : errorMessage;

      setErrorModal(true);
      setErrorMessages(errorMessage);
      // Display the error message in an alert
      // Alert.alert('Error', errorMessage, [{ text: 'Ok', onPress: () => setIsErrror(false) }]);
    },
    onSuccess: data => onSuccessMet(data),
  });

  const handleUpdateLocation = () => {
    handleLocationPress();
    closeModal();
    dispatch(
      showModal({
        visible: true,
        text1: 'Done',
        text2: 'Your Location has been updated',
        buttonText: 'Close',
        buttonCallback: closeModal,
        closeModal: closeModal,
      })
    );
  };

  const handleErrorModalFunctionality = () => {
    dispatch(
      showModal({
        visible: true,
        text1: 'Error',
        text2: errorMessages,
        buttonText: 'Close',
        buttonText2: 'Update Location',
        buttonCallback: closeModal,
        buttonCallback2: handleUpdateLocation,
        closeModal: closeModal,
      })
    );
    setErrorModal(false);
  };

  const onSuccessMet = (data: any) => {
    console.log('🚀 ~ onSuccessMet ~ data:', data);
    if (!data) return Alert.alert('Error', 'Invalid QR Code');
    if (data.data.user._id === user?._id) {
      setIsErrror(false);
      return Alert.alert('Error', 'Please scan a different QR Code');
    }
    if (!data.data.metBefore) {
      navigate('MomentsMatch', {
        id: 12343,
        user: data.data.user,
        location_name: 'No Location',
        user_profile_image: {
          id: 4545345,
          image: data.data.user.photo.mediaId,
          uploaded_at: data.data.user.updatedAt,
        },
        metBefore: data.data.metBefore,
      });
      return;
    }

    dispatch(
      setMatchedUser({
        meetupId: 123,
        id: 12343,
        user: data.data.user,
        metBefore: data.data.metBefore,
        location_name: 'No Location',
        user_profile_image: {
          id: 123,
          image: '',
          uploaded_at: 'fdaskfjdsakf',
        },
      })
    );
    navigate('MomentsSelfie', {
      id: 12343,
      user: data.data.user,
      metBefore: data.data.metBefore,
      location_name: 'No Location',
      user_profile_image: {
        id: 4545345,
        image: data.data.user.photo.mediaId,
        uploaded_at: data.data.user.updatedAt,
      },
    });
  };

  const onBarCodeScanned = useCallback((codes: Code[]) => {
    console.log(isLoading, 'pipipo');
    if (isLoading) return;
    const value = codes[0]?.value;
    if (value == null) return;
    console.log('gettinig value------------', value);
    setIsErrror(true);
    mutate({ queryId: value });
  }, []);

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: throttle((data: any) => {
      onBarCodeScanned(data);
    }, 1000),
  });

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'background') {
        setIsActive(false);
      } else if (nextAppState === 'active') {
        setIsActive(true);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (isFocused) {
      setIsActive(true);
      setIsErrror(false);
      dispatch(resetState());
    }
  }, [isFocused]);

  return (
    <>
      <ScrollView>
        <View className="bg-black px-7 pb-6">
          <Header showBackIcon backIconColor="white" />
          <View
            style={sizes}
            className="overflow-hidden w-[300px] h-[300px] rounded-xl self-center mt-4 justify-center items-center">
            <Image
              source={require('../../../../assets/images/scan.png')}
              className="z-50 absolute"
            />
            {hasPermission && device ? (
              <Camera
                style={isInitialized ? { width: 300, height: 300 } : StyleSheet.absoluteFill}
                device={device}
                isActive={isActive}
                codeScanner={isError ? undefined : codeScanner}
                onInitialized={() => setIsInitialized(true)}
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

        <View className="items-center">
          <Text className=" pt-[140px] pb-[154px] font-Regular text-[15px] leading-[16] text-black">
            Scan QR code to view account
          </Text>
          <TouchableOpacity className="py-[12px] px-[50px] bg-[#00A3FF] rounded-[44px]">
            <Text className="font-bold text-[12px] text-white">RETURN</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </>
  );
};

export default ScanDiscountCode;
