import { useEffect, useMemo, useState } from 'react';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { NavigationProp, RouteProp, useRoute } from '@react-navigation/native';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useKeyboardVisible } from '../../../hooks/useKeyboardVisible';
import { useMutation } from '@tanstack/react-query';
import { setTokensAndQueryId, setUserInfo } from '../../../store/auth/userSlice';
import { parseApiError } from '../../../utils/helpers';
import messaging from '@react-native-firebase/messaging';
import { authApi } from '../../../services/auth/auth.api';
import { clearStoredTokens, setStoredTokens } from '../../../services/client/authToken';
import { getApiErrorMessage } from '../../../services/client/error';
import { toast } from 'sonner-native';

import { AuthStackParamList } from '../AuthStackNavigator';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { fetchUsdRate } from '../../../store/currency/currencySlice';
import { normalizeCurrencyCode } from '../../../utils/currency';

export const useSignInActions = () => {
  const dispatch = useAppDispatch();
  const [password, setPassword] = useState('');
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
  const { mutate, isPending: isLoading, error } = useMutation({ mutationFn: authApi.signIn });
  const sendCodeMutation = useMutation({ mutationFn: authApi.sendCodeForForgotPin });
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
      console.log(err, 'onSignIn error');
      fcmToken = '1234567';
    }
    console.log('🚀 ~ onSignIn ~ fcmToken:', fcmToken);

    mutate(
      {
        password,
        email: userInfo.email,
        countryCode: '+91',
        fcmToken: fcmToken,
      },
      {
        onSuccess: result => {
          console.log(result, 'outputresult');
          console.log({ ...result.data.user }, 'result.data.user');
          dispatch(
            setUserInfo({
              ...result.data.user,
            })
          );
          dispatch(
            fetchUsdRate({
              toCurrency: normalizeCurrencyCode(result?.data?.user?.shopSettings?.currency || 'USD'),
              force: true,
            })
          );
          if (!result.data.isReferred) {
            clearStoredTokens();
            dispatch(
              setTokensAndQueryId({
                accessToken: '',
                refreshToken: '',
              })
            );
            navigate('EnterReferralCode', {
              token: result?.accessToken,
              refreshToken: result?.refreshToken,
              user: result?.data?.user,
            });
            return;
          }
          setStoredTokens({ accessToken: result.accessToken, refreshToken: result.refreshToken });
          dispatch(
            setTokensAndQueryId({
              accessToken: result?.accessToken,
              refreshToken: result?.refreshToken,
            })
          );
          void authApi.trackLogin(result.accessToken).catch(trackError => {
            console.log('trackLogin failed after sign-in', trackError);
          });
          reset({
            index: 0,
            routes: [{ name: 'BottomTabs' }],
          });
        },
        onError: (err: unknown) => {
          const rawMessage = getApiErrorMessage(err);
          console.log('🚀 ~ onSignIn ~ rawMessage:', rawMessage);

          if (rawMessage?.includes('waiting list')) {
            let parsedUserInformation: any;
            try {
              parsedUserInformation = JSON.parse(rawMessage)?.[1];
            } catch {
              parsedUserInformation = undefined;
            }
            const userData = parsedUserInformation?.[0] as {
              accessToken: string;
              refreshToken: string;
              user: {
                query_id: string;
                username: string;
              };
            };

            clearStoredTokens();
            dispatch(
              setTokensAndQueryId({
                accessToken: '',
                refreshToken: '',
              })
            );
            dispatch(
              setUserInfo({
                email: userInfo.email,
                photo: userInfo.user?.photo,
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
              });
            } else {
              toast.error('Please try again.');
            }
          } else {
            let message = rawMessage;
            try {
              const parsed = JSON.parse(rawMessage);
              message = parsed?.message || parsed?.data?.message || message;
            } catch {
              // keep rawMessage
            }

            setErrorText(
              message?.toLowerCase?.().includes('invalid') ? 'Invalid Password' : String(message)
            );
            setModalVisible(true);
          }
        },
      }
    );
  };

  const onPressConfirmOtpConfirmationModal = (param: any) => {
    if (!param) param = {};
    sendCodeMutation.mutate(
      { email: params.email },
      {
        onSuccess: result => {
          setShowConfirmationModal(false);
          navigate('EnterOtp', {
            email: params.email,
            otp: result.data.otp,
            ...param,
          });
        },
        onError: (error: any) => {
          setShowConfirmationModal(false);
          console.log(error, 'error');
          const rawMessage = getApiErrorMessage(error);
          let errorMessage = rawMessage;
          let errorData: any;

          try {
            const parsedError = JSON.parse(rawMessage);
            errorMessage = parsedError.message || parsedError.data?.message || errorMessage;
            errorData = parsedError.data || parsedError;
          } catch {
            errorData = (error as any)?.data;
          }

          if (errorMessage === 'cannot generate OTP within 10 minutes' && errorData) {
            const updatedAt = errorData.updatedAt;

            navigate('EnterOtp', {
              email: params.email,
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
    password,
    error,
    reset,
    mutate,
    setPassword,
    navigate,
    onSignIn,
    isLoading,
    errorMessage,
    animatedTextStyle,
    sendCodeErrorMessage,
    isSendCodeLoading: sendCodeMutation.isPending,
    showConfirmationModal,
    setShowConfirmationModal,
    animatedSpaceHeightStyle,
    onPressConfirmOtpConfirmationModal,
    modalVisible,
    setModalVisible,
    errorText,
  };
};
