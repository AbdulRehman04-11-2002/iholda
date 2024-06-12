import { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { storage } from '../../../../App';
import { NavigationProp, RouteProp, useRoute } from '@react-navigation/native';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useKeyboardVisible } from '../../../hooks/useKeyboardVisible';
import { useMutation } from 'react-query';
import Api from '../../../services/Api';
import { setUserInfo } from '../../../store/auth/userSlice';
import { parseApiError } from '../../../utils/helpers';
import messaging from '@react-native-firebase/messaging';

import { AuthStackParamList } from '../AuthStackNavigator';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { setUser } from '../../../store/userDataSlice';
import auth, { firebase } from '@react-native-firebase/auth';

export const useSignInActions = () => {
  const dispatch = useAppDispatch();
  const [pin, setPin] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [errorText, setErrorText] = useState('');
  const userInfo = useSelector(userSelector);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const { navigate, reset } = useAppNavigation<
    NavigationProp<
      AuthStackParamList & {
        BottomTabs: undefined;
      }
    >
  >();
  const [otpLoading, setOtpLoading] = useState(false);
  const { params } = useRoute<RouteProp<AuthStackParamList, 'SignIn'>>();
  const { mutate, isLoading, error } = useMutation(Api.signIn);
  const sendCodeMutation = useMutation(Api.sendCodeForForgotPin);
  const sharedValue = useSharedValue(44);
  const sharedPadding = useSharedValue(40);
  const sharedSpaceHeightValue = useSharedValue(80);
  const isVisible = useKeyboardVisible();

  useEffect(() => {
    if (isVisible) {
      sharedValue.value = 44;
      sharedSpaceHeightValue.value = 70;
      sharedPadding.value = 110;
    } else {
      sharedValue.value = 44;
      sharedSpaceHeightValue.value = 70;
      sharedPadding.value = 0;
    }
  }, [isVisible]);

  const animatedTextStyle = useAnimatedStyle(() => ({
    fontSize: withTiming(sharedValue.value),
    paddingTop: withTiming(sharedPadding.value),
  }));

  const animatedSpaceHeightStyle = useAnimatedStyle(() => ({
    height: withTiming(sharedSpaceHeightValue.value),
  }));

  const sendCodeErrorMessage = useMemo(
    () => parseApiError(sendCodeMutation.error),
    [sendCodeMutation.error]
  );

  const errorMessage = useMemo(
    () => parseApiError(error) || parseApiError(error, 'non_field_errors'),
    [error]
  );

  const onSignIn = async () => {
    console.log(userInfo, 'userInfo');
    const fcmToken = await messaging().getToken();
    console.log('🚀 ~ onSignIn ~ fcmToken:', fcmToken);

    mutate(
      {
        pin,
        phone: userInfo.phone,
        countryCode: userInfo.countryCode,
        fcmToken: fcmToken,
      },
      {
        onSuccess: result => {
          storage.set(
            'tokensAndQueryId',
            JSON.stringify({
              accessToken: result.data.accessToken,
              refreshToken: result.data.refreshToken,
            })
          );
          Api.setToken(result.data.accessToken);
          dispatch(
            setUserInfo({
              ...result.data.user,
              plasticAgent: result.data?.plasticAgent,
            })
          );
          if (!result.data.isReferred) {
            navigate('EnterReferralCode', {
              token: result?.data?.accessToken,
              refreshToken: result?.data?.refreshToken,
              user: result?.data?.user,
              plasticAgent: result?.data?.plasticAgent,
            });
            return;
          }
          reset({
            index: 0,
            routes: [{ name: 'BottomTabs' }],
          });
        },
        onError: (err: { message: string }) => {
          console.log('🚀 ~ onSignIn ~ err?.message:', err?.message);
          if (err?.message?.includes('waiting list')) {
            const parsedUserInformation = JSON.parse(err.message)?.[1];
            const userData = parsedUserInformation?.[0] as {
              accessToken: string;
              refreshToken: string;
              user: {
                query_id: string;
                username: string;
              };
            };
            const userImage = parsedUserInformation?.[2] as {
              image: { id: string; image: string; uploaded_at: string };
            };

            Api.setToken(userData.accessToken);
            dispatch(
              setUserInfo({
                phone: userInfo.phone,
                userImage: userImage.image.image,
                query_id: userData.user.query_id,
                username: userData.user.username,
                accessToken: userData.accessToken,
                refreshToken: userData.refreshToken,
              })
            );
            if (userData.accessToken) {
              navigate('EnterReferralCode', {
                token: userData?.accessToken,
                refreshToken: userData?.refreshToken,
                user: userData?.user,
                plasticAgent: userData?.plasticAgent,
              });
            } else {
              Alert.alert('Informing', 'Please try again.');
            }
          } else {
            const errorMessageObject = JSON.parse(err?.message);
            const errorMessage = errorMessageObject?.message;
            setErrorText(
              errorMessage.toLowerCase().includes('invalid')
                ? 'Invalid Pin'
                : errorMessage.toString()
            );
            setModalVisible(true);
            // if(err.message.includes('Invalid password')){

            // }
          }
        },
      }
    );
  };

  const onPressConfirmOtpConfirmationModal = async (param: any) => {
    if (!param) param = {};
    const formattedPhone = `${param.selectedCountry.phone}${param.numWithoutCountryCode}`;

    const storedVerificationId = storage.getString('verificationId');
    const storedPhoneNumber = storage.getString('phoneNumber');
    const storedCreatedAt = storage.getString('createdAt');

    const currentTime = new Date().getTime();
    const tenMinutesInMillis = 10 * 60 * 1000;
    const isWithinTenMinutes =
      storedCreatedAt && currentTime - new Date(storedCreatedAt).getTime() < tenMinutesInMillis;

    if (storedVerificationId && storedPhoneNumber === formattedPhone && isWithinTenMinutes) {
      setShowConfirmationModal(false);
      navigate('ConfirmOtp', {
        phone: param.phone,
        verificationId: storedVerificationId,
        method: 'SMS',
        numWithoutCountryCode: param.numWithoutCountryCode,
        selectedCountry: param.selectedCountry,
        type: 'resetPin',
        updatedAt: storedCreatedAt,
        formattedPhone: formattedPhone.substring(1, formattedPhone.length),
      });
      return;
    } else {
      storage.delete('verificationId');
      storage.delete('phoneNumber');
      storage.delete('createdAt');
    }

    try {
      setShowConfirmationModal(false);
      setOtpLoading(true);
      const confirmation = await auth()
        .verifyPhoneNumber(formattedPhone)
        .on('state_changed', phoneAuthSnapshot => {
          console.log('Snapshot state: ', phoneAuthSnapshot);
          if (phoneAuthSnapshot.state === 'error') {
            setErrorText('Failed to send OTP. Please try again.');
            setModalVisible(true);
          }
          if (phoneAuthSnapshot.state === 'sent') {
            storage.set('verificationId', phoneAuthSnapshot.verificationId);
            storage.set('phoneNumber', formattedPhone);
            storage.set('createdAt', new Date().toISOString());
            setOtpLoading(false);
            navigate('ConfirmOtp', {
              phone: param.phone,
              verificationId: phoneAuthSnapshot.verificationId,
              method: 'SMS',
              numWithoutCountryCode: param.numWithoutCountryCode,
              selectedCountry: param.selectedCountry,
              type: 'resetPin',
              formattedPhone: formattedPhone.substring(1, formattedPhone.length),
            });
            return;
          }
        });
    } catch (error) {
      setErrorText('Failed to send OTP. Please try again.');
      setModalVisible(true);
    }
  };

  return {
    pin,
    error,
    reset,
    mutate,
    setPin,
    navigate,
    onSignIn,
    isLoading,
    errorMessage,
    animatedTextStyle,
    sendCodeErrorMessage,
    showConfirmationModal,
    setShowConfirmationModal,
    animatedSpaceHeightStyle,
    onPressConfirmOtpConfirmationModal,
    modalVisible,
    setModalVisible,
    errorText,
    otpLoading,
  };
};
