import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { NavigationProp, useNavigation, useRoute } from '@react-navigation/native';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useMutation } from '@tanstack/react-query';
import Api from '../../../services/Api';
import { text } from '../../../theme/text';
import { getHitSlop, verticalScale } from '../../../utils/helpers';

import { AuthStackParamList } from '../AuthStackNavigator';
import OTPInput from '../components/OTPInput';
import { useSelector } from 'react-redux';
import { userEmailSelector} from '../../../store/auth/userSelectors';
import Toast from 'react-native-toast-message';
import { VerifyOTPMessage } from '../../../types/AuthTypes';

const ConfirmOtpScreen = ({ route }: any) => {
  const [otp, setOtp] = useState('');
  const email = useSelector(userEmailSelector);
  const { navigate } = useAppNavigation<NavigationProp<AuthStackParamList>>();

  const updatedAt = new Date(route.params.updatedAt).getTime();
  const currentTime = Date.now();
  const initialRemainingTime = updatedAt ? Math.max(600000 - (currentTime - updatedAt), 0) : 600000;
  const [remainingTime, setRemainingTime] = useState(initialRemainingTime);

  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingTime(prev => (prev > 0 ? prev - 1000 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const { error, isLoading, mutate } = useMutation({
    mutationFn: Api.verifyOtp,
    onSuccess: result => {
      if (
        result.msg === VerifyOTPMessage.OTP_VERIFIED_USER_NOT_REGISTERED ||
        result.msg === VerifyOTPMessage.OTP_VERIFIED
      ) {
        navigate('UserAvatarAndUsernameUpdate');
      }
    },
    onError: err => {
      console.log(err);
    },
  });

  const onPressContinue = () => mutate({ otp, email });
  const errorMessage = (error as { message: string })?.message;
  const confirmMutationErrorMessage =
    errorMessage === 'OTP not found' ? 'Invalid OTP' : errorMessage;

  const formatTime = time => {
    const minutes = Math.floor(time / 60000);
    const seconds = ((time % 60000) / 1000).toFixed(0);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <View className="flex-1 bg-blue justify-center" style={{ paddingHorizontal: 10 }}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ marginTop: verticalScale(120) }}>
        <View className="mb-20">
          <Text className={text({ type: 'b44', class: 'text-white' })}>
            Confirm  Email OTP code
          </Text>
          <View className="flex-row items-center">
            <Text
              className={text({
                type: 'l13',
                class: 'text-white opacity-80 mr-2',
              })}>
              sent to {email} 
            </Text>
          </View>
        </View>
        <OTPInput onChangeOtp={setOtp} />
        <Pressable
          onPress={() => {
            if (remainingTime > 0) return;
            navigate('ChooseAuthMethod', {
              isSelectScreen: true,
              resetTimer: () => setRemainingTime(600000), // Reset to 10 minutes
              email
            });
          }}
          disabled={remainingTime > 0}>
          <Text
            className={text({
              type: 'r15',
              class: 'text-center text-white mb-8',
            })}>
            {remainingTime > 0 ? `Resend in ${formatTime(remainingTime)}` : 'Try again'}
          </Text>
        </Pressable>
        {  (
          <Text
            className={text({
              type: 'm13',
              class: 'text-white text-center mb-2',
            })}>
            {Api._otp} is showed for only dev mode
          </Text>
        )}
        <Button
          title="Continue"
          type="borderedSolid"
          extraStyles={{ borderWidth: 5, borderColor: 'white', width: 190 }}
          isLoading={isLoading}
          onPress={onPressContinue}
          disabled={isLoading || otp.length !== 6}
          customContainer={`self-center ${otp.length !== 6 && ' opacity-40'} `}
        />
      </ScrollView>
      <ErrorModal errorText={confirmMutationErrorMessage} />
    </View>
  );
};

export default ConfirmOtpScreen;
