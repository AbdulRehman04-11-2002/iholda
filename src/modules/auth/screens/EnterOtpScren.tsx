import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { NavigationProp, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useMutation } from 'react-query';
import Api from '../../../services/Api';
import { text } from '../../../theme/text';
import { getHitSlop, parseApiError } from '../../../utils/helpers';
import { AuthStackParamList } from '../AuthStackNavigator';
import OTPInput from '../components/OTPInput';
import { horizontalScale, verticalScale } from '../../../utils/helpers';

const EnterOtpScreen = ({ route }: any) => {
  const [otp, setOtp] = useState('');
  const { goBack } = useNavigation();
  const { params } = useRoute<RouteProp<AuthStackParamList, 'EnterOtp'>>();
  const { navigate, setParams } = useAppNavigation<NavigationProp<AuthStackParamList>>();

  const createdAt: any = new Date(params?.createdAt);
  const updatedAt: any = new Date(params?.updatedAt);
  const now: any = new Date();
  const elapsedTime = (now - updatedAt) / 1000;
  const remainingTime = 600 - elapsedTime;

  const [timeLeft, setTimeLeft] = useState(Math.max(remainingTime, 0));

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  const setMethod = (m: string) => {
    setParams({
      method: m,
    });
  };

  const { error, isLoading, mutate } = useMutation(Api.resetPinCodeConfirm, {
    onSuccess: result => {
      if (result.message === 'OTP verified successfully') {
        navigate('ResetPin', { phone: params.phone });
      }
    },
  });

  const enterOtpMutationErrorMessage = parseApiError(error as { message: string });

  const onPressContinue = () => {
    mutate({
      code: otp,
      phoneNumber: params?.phone,
    });
  };

  return (
    <View
      className="flex-1 bg-blue justify-center"
      style={{ paddingHorizontal: horizontalScale(12) }}>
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
            <Text className={text({ type: 'l13', class: 'text-white opacity-80 mr-2' })}>
              sent to {params?.phone}
            </Text>
            <Button
              type="ghost"
              title="Change"
              onPress={goBack}
              hitSlop={getHitSlop({ value: 15 })}
              customTextClass={text({ type: 'm13', class: 'underline text-white font-Medium' })}
            />
          </View>
        </View>
        <OTPInput onChangeOtp={setOtp} />
        <Pressable
          onPress={() => {
            if (timeLeft !== 0) return;
            navigate('ChooseAuthMethod', {
              isSelectScreen: true,
              setMethod,
              phoneNumber: route?.params?.numWithoutCountryCode,
              selectedCountry: route?.params?.selectedCountry,
            });
          }}
          disabled={timeLeft !== 0}>
          <Text className={text({ type: 'r15', class: 'text-center text-white mb-8' })}>
            {timeLeft === 0
              ? 'Try again'
              : `Resend in ${Math.floor(timeLeft / 60)}:${('0' + Math.floor(timeLeft % 60)).slice(
                  -2
                )}`}
          </Text>
        </Pressable>
        {__DEV__ && (
          <Text className={text({ type: 'm13', class: 'text-white text-center mb-2' })}>
            {params?.otp} is showed for only dev mode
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
      <ErrorModal errorText={enterOtpMutationErrorMessage} />
    </View>
  );
};

export default EnterOtpScreen;
