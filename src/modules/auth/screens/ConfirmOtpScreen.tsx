import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useMutation } from 'react-query';
import { useSelector } from 'react-redux';
import Api from '../../../services/Api';
import { userPhoneSelector, userSelector } from '../../../store/auth/userSelectors';
import { useTimer } from '../../../store/auth/useTimer';
import { text } from '../../../theme/text';
import { VerifyOTPMessage } from '../../../types/AuthTypes';
import { getHitSlop, verticalScale } from '../../../utils/helpers';

import { AuthStackParamList } from '../AuthStackNavigator';
import OTPInput from '../components/OTPInput';
import Toast from 'react-native-toast-message';

const ConfirmOtpScreen = ({ route }: any) => {
  const [otp, setOtp] = useState('');
  const { goBack } = useNavigation();
  const phone = useSelector(userPhoneSelector);
  const { navigate, setParams } = useAppNavigation<NavigationProp<AuthStackParamList>>();
  const { remainingTime, resetTimer } = useTimer({
    duration: 30,
    onTimeout: () => null,
  });

  const setMethod = (m: string) => {
    setParams({
      method: m,
    });
  };

  const { error, isLoading, mutate } = useMutation(Api.verifyOtp, {
    onSuccess: result => {
      console.log('🚀 ~ ConfirmOtpScreen ~ result:', result);
      if (
        result.message === VerifyOTPMessage.OTP_VERIFIED_USER_NOT_REGISTERED ||
        result.message === VerifyOTPMessage.OTP_VERIFIED
      ) {
        navigate('UserAvatarAndUsernameUpdate');
      }
    },
    onError: err => {
      console.log('🚀 ~ ConfirmOtpScreen ~ err:', err);
    },
  });

  const errorMessage = (error as { message: string })?.message;
  const confirmMutationErrorMessage =
    errorMessage === 'OTP not found' ? 'Invalid OTP' : errorMessage;

  const onPressContinue = () => mutate({ otp });

  return (
    <View className="flex-1 bg-blue justify-center" style={{ paddingHorizontal: 10 }}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ marginTop: verticalScale(120) }}>
        <View className="mb-20">
          <Text className={text({ type: 'b44', class: 'text-white' })}>
            Confirm {route?.params?.method}
            {route?.params?.method === 'SMS' ? '\n' : ' '}OTP code
          </Text>
          <View className="flex-row items-center">
            <Text
              className={text({
                type: 'l13',
                class: 'text-white opacity-80 mr-2',
              })}>
              sent to {phone} via {route?.params?.method}
            </Text>
            <Button
              type="ghost"
              title="Change"
              onPress={goBack}
              hitSlop={getHitSlop({ value: 15 })}
              customTextClass={text({
                type: 'm13',
                class: 'underline text-white font-Medium',
              })}
            />
          </View>
        </View>
        <OTPInput onChangeOtp={setOtp} />
        <Pressable
          onPress={() => {
            if (remainingTime !== '00') return;
            navigate('ChooseAuthMethod', {
              isSelectScreen: true,
              setMethod,
              resetTimer,
              phoneNumber: route?.params?.numWithoutCountryCode,
              selectedCountry: route?.params?.selectedCountry,
            });
            return;
          }}
          disabled={remainingTime !== '00'}>
          <Text
            className={text({
              type: 'r15',
              class: 'text-center text-white mb-8',
            })}>
            {remainingTime === '00' ? 'Try again' : `Resend in ${remainingTime}`}
          </Text>
        </Pressable>
        {__DEV__ && (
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
