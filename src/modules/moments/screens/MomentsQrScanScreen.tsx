import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, ScrollView, Text, View, ActivityIndicator, AppState } from 'react-native';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Icons from '../../../components/Icons';
import { useDispatch, useSelector } from 'react-redux';
import { resetState, setMatchedUser } from '../../../store/moments/momentsSlice';
import colors from '../../../theme/colors';
import { text } from '../../../theme/text';
import { width } from '../../../utils/helpers';

import MeetupAndJobButtons from '../components/MeetupAndJobButtons';
import { MomentsStackParamList } from '../MomentsStackNavigator';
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
import LocationErrorMOdal from '../components/LocationErrorModal';
import { userSelector } from '../../../store/auth/userSelectors';
import { useUserUpdateActions } from '../../settings/hooks/useUserUpdateActions';
import { usePostMeetupFromQrMutation } from '../../../services/moments/moments.mutation';
import { toast } from 'sonner-native';
import Screen from '../../../components/Screen';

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

const MomentsQrScanScreen = () => {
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

  // Request camera permission when component mounts
  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, []);

  // Handle camera activation based on screen focus
  useEffect(() => {
    // Only activate camera when screen is focused
    setIsActive(isFocused);

    if (isFocused) {
      setIsErrror(false);
      dispatch(resetState());
    } else {
      // Explicitly deactivate camera when screen is not focused
      setIsActive(false);
    }

    // Clean up function to ensure camera is closed when unmounting
    return () => {
      setIsActive(false);
    };
  }, [isFocused, dispatch]);

  // Handle app state changes (background, active)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        // Ensure camera is disabled when app goes to background
        setIsActive(false);
      } else if (nextAppState === 'active' && isFocused) {
        // Only reactivate if the screen is also focused
        setIsActive(true);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isFocused]);

  const closeModal = () => {
    dispatch(showModal(modalInitialState));
    setIsErrror(false);
  };

  const postMeetupMutation = usePostMeetupFromQrMutation();
  const { mutate, isPending: isLoading } = postMeetupMutation;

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
    if (!data) {
      toast.error('Invalid QR Code');
      return;
    }
    if (data?.data?.qrUser?._id === user?._id) {
      setIsErrror(false);
      toast.error('Please scan a different QR Code');
      return;
    }
    if (!data?.data?.isMetBefore) {
      navigate('MomentsMatch', {
        id: 12343,
        user: data?.data?.qrUser,
        location_name: 'No Location',
        user_profile_image: {
          id: 4545345,
          image: data?.data?.qrUser?.photo,
          uploaded_at: data?.data?.qrUser?.updatedAt,
        },
        metBefore: data?.data?.isMetBefore,
      });
      return;
    }

    dispatch(
      setMatchedUser({
        meetupId: 123,
        id: 12343,
        user: data?.data?.qrUser,
        metBefore: data?.data?.isMetBefore,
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
      user: data?.data?.qrUser,
      metBefore: data?.data?.isMetBefore,
      location_name: 'No Location',
      user_profile_image: {
        id: 4545345,
        image: data?.data?.qrUser?.photo,
        uploaded_at: data?.data?.qrUser?.updatedAt, // Fixed typo: was 'ddata'
      },
    });
  };

  const onBarCodeScanned = useCallback(
    (codes: Code[]) => {
      console.log(isLoading, 'pipipo');
      if (isLoading) return;
      const value = codes[0]?.value;
      if (value == null) return;
      console.log('getting value------------', value);
      setIsErrror(true);
      mutate(
        { queryId: value },
        {
          onError: async (error: any) => {
            setIsErrror(true);
            console.log('🚀 ~ onError: ~ meetuperror:', error);

            let errorMessage = 'An unknown error occurred';

            try {
              console.log(error?.message, 'errorMessageerrorMessageerrorMessageerrorMessage');
              // Attempt to parse the error as JSON
              const errorObject = JSON.parse(error?.message || '');
              errorMessage = errorObject?.message || errorMessage;
              console.log(errorMessage, 'errorMessageerrorMessageerrorMessageerrorMessage');
            } catch (parseError) {
              // Handle parsing error if necessary
              console.error('Error parsing JSON:', parseError);
            }

            errorMessage = errorMessage?.toLowerCase().includes('location mismatch')
              ? "Your location must be close to the other user's location. Please make sure you're nearby and try again."
              : errorMessage;

            setErrorModal(true);
            setErrorMessages(errorMessage);
          },
          onSuccess: data => onSuccessMet(data),
        }
      );
    },
    [isLoading, mutate]
  );

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: throttle((data: any) => {
      onBarCodeScanned(data);
    }, 1000),
  });

  return (
    <Screen background="black" statusBarStyle="light-content">
      <ScrollView className="bg-white">
        <View className="bg-black px-7 pb-6">
          <Header
            showBackIcon
            backIconColor="white"
            rightComponent={<Icons.QrCodeIcon />}
            onPressRight={() => navigate('MomentsQrCode')}
          />
          <View
            style={sizes}
            className="overflow-hidden rounded-xl self-center mt-4 border-white border-b1"
          >
            {hasPermission && device ? (
              <Camera
                style={isInitialized ? sizes : StyleSheet.absoluteFill}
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

        <View className="flex-1 justify-around">
          <View className="px-7 mt-8">
            <Text
              className={text({
                type: 'b34',
                class: 'text-center mb-3',
              })}
              style={{ fontWeight: '700' }}
            >
              Meetup
            </Text>
            <Text
              className={text({
                type: 'r15',
                class: 'text-center',
              })}
            >
              Position the QR code at the center of the square and scan to create a moment.
            </Text>
          </View>
          <View style={{ height: 100 }} />
        </View>

        {/* <MeetupAndJobButtons isAbsolute={false} flow="meetup" /> */}
      </ScrollView>
      <View className="absolute right-0 bottom-0 w-full">
        <MeetupAndJobButtons isAbsolute={false} flow="meetup" />
      </View>
      <LocationErrorMOdal
        visible={errorModal}
        buttonText="OK"
        text1="Error"
        text2="Your location must be close to the other user's location. Please make sure you're nearby and try again."
        buttonCallback={() => handleErrorModalFunctionality()}
      />
    </Screen>
  );
};

export default MomentsQrScanScreen;
