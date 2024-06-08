import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { text } from '../../../theme/text';
import { getHitSlop, verticalScale } from '../../../utils/helpers';

import { AuthStackParamList } from '../AuthStackNavigator';
import OTPInput from '../components/OTPInput';
import { useSelector } from 'react-redux';
import { userPhoneSelector } from '../../../store/auth/userSelectors';
import Toast from 'react-native-toast-message';
import auth from '@react-native-firebase/auth';
import Api from '../../../services/Api';
import { storage } from '../../../../App';

const ConfirmOtpScreen = ({ route }: any) => {
  const [otp, setOtp] = useState('');
  const { goBack } = useNavigation();
  const phone = useSelector(userPhoneSelector);
  const { navigate, setParams } = useAppNavigation<NavigationProp<AuthStackParamList>>();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const updatedAt = new Date(route.params.updatedAt).getTime();
  const currentTime = Date.now();
  const initialRemainingTime = updatedAt ? Math.max(600000 - (currentTime - updatedAt), 0) : 600000;
  const [remainingTime, setRemainingTime] = useState(initialRemainingTime);

  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingTime(prev => {
        if (prev > 0) {
          return prev - 1000;
        } else {
          clearInterval(interval);
          return 0;
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const setMethod = (m: string) => {
    setParams({
      method: m,
    });
  };

  const verifyOtp = async () => {
    setIsLoading(true);
    try {
      const { verificationId, type } = route.params;
      const credential = auth.PhoneAuthProvider.credential(verificationId, otp);
      console.log(credential, 'credential');

      // Use signInWithCredential to verify the OTP and sign in or create the user
      const userCredential = await auth().signInWithCredential(credential);
      console.log(userCredential, 'userCredential');

      if (type === 'resetPin') {
        console.log('resetPin');
        console.log(route.params, 'lklklk');
        const response = await Api.resetPasswordToken({ phone: route.params.formattedPhone });
        console.log(response, 'response');
        if (response.statusCode === 200) {
          navigate('ResetPin', {
            phone: route.params.formattedPhone,
            resetToken: response.data.resetToken,
          });
        } else {
          setErrorMessage('Failed to get reset token. Please try again.');
        }
      } else {
        navigate('UserAvatarAndUsernameUpdate');
      }
    } catch (error) {
      console.log(error, 'error');
      setErrorMessage('Invalid OTP or failed to create user');
    } finally {
      setIsLoading(false);
      storage.delete('verificationId');
      storage.delete('phoneNumber');
      storage.delete('createdAt');
    }
  };

  const onPressContinue = () => verifyOtp();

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
            Confirm {route.params.method}
            {route.params.method === 'SMS' ? '\n' : ' '}OTP code
          </Text>
          <View className="flex-row items-center">
            <Text
              className={text({
                type: 'l13',
                class: 'text-white opacity-80 mr-2',
              })}>
              sent to {phone} via {route.params.method}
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
            if (remainingTime > 0) return;
            navigate('ChooseAuthMethod', {
              isSelectScreen: true,
              setMethod,
              resetTimer: () => setRemainingTime(600000), // Reset to 10 minutes
              phoneNumber: route?.params?.numWithoutCountryCode,
              selectedCountry: route?.params?.selectedCountry,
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
        <Button
          title="Continue"
          type="borderedSolid"
          extraStyles={{ borderWidth: 5, borderColor: 'white', width: 190 }}
          isLoading={isLoading}
          onPress={onPressContinue}
          disabled={isLoading || otp.length !== 6 || remainingTime === 0}
          customContainer={`self-center ${otp.length !== 6 && ' opacity-40'} `}
        />
      </ScrollView>
      <ErrorModal errorText={errorMessage} />
    </View>
  );
};

export default ConfirmOtpScreen;
