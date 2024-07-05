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
import { setTokensAndQueryId, setUserInfo } from '../../../store/auth/userSlice';
import { parseApiError } from '../../../utils/helpers';
import messaging from '@react-native-firebase/messaging';

import { AuthStackParamList } from '../AuthStackNavigator';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';

export const filterContacts = (contacts: string[], phoneCode: string) => {
  return contacts
    .map(contact => {
      let filteredContact = contact.replace(/\s|\+/g, ''); // Remove spaces and plus sign
      if (filteredContact.startsWith('0')) {
        filteredContact = phoneCode + filteredContact.substring(1); // Replace leading zero with phoneCode
      }
      return filteredContact;
    })
    .filter(contact => contact.length > 6 && /^\d+$/.test(contact));
};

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
    let fcmToken;
    try {
      fcmToken = await messaging().getToken();
    } catch (err) {
      fcmToken = '1234567';
    }
    console.log('🚀 ~ onSignIn ~ fcmToken:', fcmToken);
    let filteredContacts: any = [];
    if (userInfo.contactList && userInfo.contactList.length > 0) {
      filteredContacts = await filterContacts(userInfo.contactList, userInfo.phoneCode);
    }
    mutate(
      {
        pin,
        phone: userInfo.phone,
        countryCode: userInfo.countryCode,
        fcmToken: fcmToken,
        contacts: filteredContacts,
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
            setTokensAndQueryId({
              accessToken: result?.data?.accessToken,
              refreshToken: result?.data?.refreshToken,
            })
          );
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

  const onPressConfirmOtpConfirmationModal = (param: any) => {
    if (!param) param = {};
    sendCodeMutation.mutate(
      { phoneNumber: params.phone },
      {
        onSuccess: result => {
          setShowConfirmationModal(false);
          navigate('EnterOtp', {
            phone: params.phone,
            otp: result.data.otp,
            ...param,
          });
        },
        onError: (error: any) => {
          setShowConfirmationModal(false);
          console.log(error, 'error');
          let errorMessage = error?.message;
          let errorData;

          try {
            const parsedError = JSON.parse(errorMessage);
            errorMessage = parsedError.message;
            errorData = parsedError.data;
          } catch (e) {
            console.error('Failed to parse error message:', e);
          }
          if (errorMessage === 'cannot generate OTP within 10 minutes' && errorData) {
            const updatedAt = errorData.updatedAt;

            navigate('EnterOtp', {
              phone: params.phone,
              updatedAt, // Pass updatedAt
              otp: errorData.otp,
              ...param,
            });
          } else {
            setErrorText('Failed to generate OTP. Please try again');
            setModalVisible(true);
          }
        },
      }
    );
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
  };
};
