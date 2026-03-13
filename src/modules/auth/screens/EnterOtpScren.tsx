import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { NavigationProp, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import { KeyboardAwareScrollView } from '../../../components/keyboard';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { text } from '../../../theme/text';
import { AuthStackParamList } from '../AuthStackNavigator';
import OTPInput from '../components/OTPInput';
import { horizontalScale, verticalScale } from '../../../utils/helpers';
import { useDispatch } from 'react-redux';
import { setTokensAndQueryId } from '../../../store/auth/userSlice';
import { setStoredTokens } from '../../../services/client/authToken';
import { useResetPinCodeConfirmMutation } from '../../../services/auth/auth.mutation';
import { getApiErrorMessage } from '../../../services/client/error';
import Screen from '../../../components/Screen';

const EnterOptScreen = ({ route }: any) => {
  const [otp, setOtp] = useState('');
  const { params } = useRoute<RouteProp<AuthStackParamList, 'EnterOtp'>>();
  const { navigate, setParams } = useAppNavigation<NavigationProp<AuthStackParamList>>();
  const dispatch = useDispatch();
  const updatedAt =
    params?.updatedAt != null && String(params.updatedAt).length
      ? new Date(params.updatedAt).getTime()
      : NaN;
  const email = params?.email ?? '';
  const currentTime = Date.now();
  const initialRemainingTime = Number.isFinite(updatedAt)
    ? Math.max(600000 - (currentTime - updatedAt), 0)
    : 600000;
  const [remainingTime, setRemainingTime] = useState(initialRemainingTime);

  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingTime(prev => (prev > 0 ? prev - 1000 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const setMethod = (m: string) => {
    setParams({
      method: m,
    });
  };

  const resetPinCodeConfirmMutation = useResetPinCodeConfirmMutation();
  const { error, isPending: isLoading, mutate } = resetPinCodeConfirmMutation;

  const onPressContinue = () => {
    console.log(otp);
    mutate(
      {
        code: otp,
        email,
      },
      {
        onSuccess: result => {
          if (result.msg === 'OTP verified successfully') {
            setStoredTokens({
              accessToken: result.data.token,
              refreshToken: result.data.token,
            });
            dispatch(
              setTokensAndQueryId({
                accessToken: result.data.token,
                refreshToken: result.data.token,
              })
            );
            navigate('ResetPin', { email });
          }
        },
      }
    );
  };
  let confirmMutationErrorMessage;
  if (error) {
    confirmMutationErrorMessage = 'Failed to verify OTP. Please try again';
    const errorMessage = getApiErrorMessage(error);
    confirmMutationErrorMessage = errorMessage === 'OTP not found' ? 'Invalid OTP' : errorMessage;
  }
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <Screen background="#389DD6">
      <View
        className="flex-1 bg-blue justify-center"
        style={{ paddingHorizontal: horizontalScale(12) }}
      >
        <KeyboardAwareScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ marginTop: verticalScale(120) }}
        >
          <View className="mb-20">
            <Text className={text({ type: 'b44', class: 'text-white' })}>
              Confirm Email
              {route?.params?.method === 'SMS' ? '\n' : ' '}OTP code
            </Text>
            <View className="flex-row items-center">
              <Text
                className={text({
                  type: 'l13',
                  class: 'text-white opacity-80 mr-2',
                })}
              >
                sent to {params?.email}
              </Text>
            </View>
          </View>
          <OTPInput onChangeOtp={setOtp} />
          <Pressable
            onPress={() => {
              if (remainingTime > 0) return;
              navigate('ChooseAuthMethod', {
                isSelectScreen: true,
                setMethod,
                resetTimer: () => setRemainingTime(600000), // Reset to 10 minutes
                email,
              });
            }}
            disabled={remainingTime > 0}
          >
            <Text
              className={text({
                type: 'r15',
                class: 'text-center text-white mb-8',
              })}
            >
              {remainingTime > 0 ? `Resend in ${formatTime(remainingTime)}` : 'Try again'}
            </Text>
          </Pressable>
          <Text
            className={text({
              type: 'm13',
              class: 'text-white text-center mb-2',
            })}
          >
            {params?.otp} is showed for only dev mode
          </Text>
          <Button
            title="Continue"
            type="borderedSolid"
            extraStyles={{ borderWidth: 5, borderColor: 'white', width: 190 }}
            isLoading={isLoading}
            onPress={onPressContinue}
            disabled={isLoading || otp.length !== 6}
            customContainer={`self-center ${otp.length !== 6 && ' opacity-40'} `}
          />
        </KeyboardAwareScrollView>
        <ErrorModal errorText={confirmMutationErrorMessage} />
      </View>
    </Screen>
  );
};

export default EnterOptScreen;
