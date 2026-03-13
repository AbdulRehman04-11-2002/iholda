import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { NavigationProp, useNavigation, useRoute } from '@react-navigation/native';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import { KeyboardAwareScrollView } from '../../../components/keyboard';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { text } from '../../../theme/text';
import { getHitSlop, verticalScale } from '../../../utils/helpers';

import { AuthStackParamList } from '../AuthStackNavigator';
import OTPInput from '../components/OTPInput';
import { useSelector } from 'react-redux';
import { userEmailSelector } from '../../../store/auth/userSelectors';
import { VerifyOTPMessage } from '../../../types/AuthTypes';
import { useVerifyOtpMutation } from '../../../services/auth/auth.mutation';
import { getApiErrorMessage } from '../../../services/client/error';
import Screen from '../../../components/Screen';

const ConfirmOtpScreen = ({ route }: any) => {
  const [otp, setOtp] = useState('');
  const email = useSelector(userEmailSelector);
  const { navigate } = useAppNavigation<NavigationProp<AuthStackParamList>>();

  const generatedOtp = route?.params?.otp;
  const updatedAtParam = route?.params?.updatedAt;
  const updatedAt =
    updatedAtParam != null && String(updatedAtParam).length
      ? new Date(updatedAtParam).getTime()
      : NaN;
  const currentTime = Date.now();
  const initialRemainingTime = updatedAt ? Math.max(600000 - (currentTime - updatedAt), 0) : 600000;
  const [remainingTime, setRemainingTime] = useState(initialRemainingTime);

  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingTime(prev => (prev > 0 ? prev - 1000 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const verifyOtpMutation = useVerifyOtpMutation();
  const { error, isPending: isLoading, mutate } = verifyOtpMutation;

  const onPressContinue = () =>
    mutate(
      { otp, email },
      {
        onSuccess: result => {
          if (
            result.msg === VerifyOTPMessage.OTP_VERIFIED_USER_NOT_REGISTERED ||
            result.msg === VerifyOTPMessage.OTP_VERIFIED
          ) {
            navigate('UserAvatarAndUsernameUpdate');
          }
        },
      }
    );
  const errorMessage = error ? getApiErrorMessage(error) : undefined;
  const confirmMutationErrorMessage =
    errorMessage === 'OTP not found' ? 'Invalid OTP' : errorMessage;

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <Screen background="#389DD6">
      <View className="flex-1 bg-blue justify-center" style={{ paddingHorizontal: 10 }}>
        <KeyboardAwareScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ marginTop: verticalScale(120) }}
        >
          <View className="mb-20">
            <Text className={text({ type: 'b44', class: 'text-white' })}>
              Confirm Email OTP code
            </Text>
            <View className="flex-row items-center">
              <Text
                className={text({
                  type: 'l13',
                  class: 'text-white opacity-80 mr-2',
                })}
              >
                sent to {email}
              </Text>
            </View>
            {generatedOtp != null ? (
              <View className="mt-3 bg-white/15 rounded-xl px-4 py-3">
                <Text className={text({ type: 'l13', class: 'text-white opacity-80' })}>OTP</Text>
                <Text className={text({ type: 'b20', class: 'text-white mt-1' })}>
                  {String(generatedOtp)}
                </Text>
              </View>
            ) : null}
          </View>
          <OTPInput onChangeOtp={setOtp} />
          <Pressable
            onPress={() => {
              if (remainingTime > 0) return;
              navigate('ChooseAuthMethod', {
                isSelectScreen: true,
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

export default ConfirmOtpScreen;
