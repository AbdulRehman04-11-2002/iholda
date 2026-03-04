import { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useLoadCountries } from '../../../hooks/useLoadContries';
import { CountryCodeType } from '../../../types/AuthTypes';
import { INITIAL_SELECTED_COUNTRY } from '../../../utils/fixtures';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { AuthStackParamList } from '../AuthStackNavigator';
import CountriesModal from '../components/CountriesModal';
import EmailConfirmationModal from '../components/EmailConfirmationModal';
import PhoneInput from '../components/PhoneInput';
import { setEmailData } from '../../../store/auth/userSlice';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { height, verticalScale } from '../../../utils/helpers';
import CustomErrorModal from '../../../components/ErrorModal/errorModal';
import { text } from '../../../theme/text';
import { toast } from 'sonner-native';
import { useKeyboardVisible } from '../../../hooks/useKeyboardVisible';
import Input from '../../../components/Input';
import { useVerifyEmailBeforeRegisterMutation } from '../../../services/auth/auth.mutation';
import { KeyboardAwareScrollView } from '../../../components/keyboard';
import Screen from '../../../components/Screen';

const SignUpScreen = ({ route }: any) => {
  const { navigate, goBack } = useAppNavigation<NavigationProp<AuthStackParamList>>();
  const [showPhoneConfirmationModal, setShowPhoneConfirmationModal] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [errorText, setErrorText] = useState('');
  const isVisibleKeyboard = useKeyboardVisible();
  const isSelectScreen = route?.params?.isSelectScreen;
  const [email, setEmail] = useState<string>(route?.params?.email ?? '');
  const dispatch = useAppDispatch();
  const isSmallScreen = height < 700;

  const OTPSender = useVerifyEmailBeforeRegisterMutation();

  const verifyEmailMutation = useVerifyEmailBeforeRegisterMutation();
  const { isPending: isLoading, mutate } = verifyEmailMutation;

  const onPressContinue = () => {
    setShowPhoneConfirmationModal(false);
    dispatch(setEmailData(email));
    mutate(
      { email },
      {
        onSuccess: (result: any) => {
          console.log(result.navigateTo);
          if (result.navigateTo === 'ConfirmOtp') {
            navigate('ConfirmOtp', {
              email,
              updatedAt: result?.data?.updatedAt,
              otp: result?.data?.otp,
            });
            return;
          }
          if (result.navigateTo === 'SignIn') {
            navigate('SignIn', {
              email,
            });
          }
        },
        onError: (error: any) => {
          console.log(error, 'error');
          if (error.message === 'cannot generate OTP within 10 minutes') {
            const updatedAt = error.data?.updatedAt;
            navigate('ConfirmOtp', {
              email,
              updatedAt,
              otp: error.data?.otp,
            });
          } else if (error.message === 'Email is already registered') {
            navigate('SignIn', {
              email,
            });
          } else {
            setErrorText(error.message);
            setModalVisible(true);
          }
        },
      }
    );
  };

  return (
    <Screen statusBarStyle="dark-content"><View className="pt-10 bg-blue flex-1 px-7 justify-center">
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          marginTop: isSmallScreen ? verticalScale(80) : verticalScale(120),
          flexGrow: 1,
        }}
      >
        <Text
          className="mb-16"
          style={{
            fontSize: isSmallScreen ? 42 : 48,
            color: 'white',
            fontWeight: '600',
          }}
        >
          Enter your{'\n'}Email
        </Text>
        <Input
          onChangeText={text => setEmail(text)}
          placeholder="e.g example@mail.com"
          value={email}
          editable={!isLoading}
        />
        <Button
          title={isSelectScreen ? 'Resend' : 'Continue'}
          type="borderedSolid"
          extraStyles={{ borderWidth: 5, borderColor: 'white', width: 190 }}
          isLoading={isSelectScreen ? OTPSender.isPending : isLoading}
          onPress={() => {
            if (isSelectScreen) {
              dispatch(setEmailData(email));
              OTPSender.mutate(
                { email },
                {
                  onSuccess: (result: any) => {
                    if (result?.navigateTo === 'SignIn') {
                      navigate('SignIn', { email });
                      return;
                    }
                    route?.params?.resetTimer();
                    goBack();
                  },
                  onError: (err: any) => {
                    if (err.message === 'cannot generate OTP within 10 minutes') {
                      route?.params?.resetTimer();
                      goBack();
                    } else {
                      toast.error('Something went wrong try again.');
                    }
                  },
                }
              );

              return;
            }
            setShowPhoneConfirmationModal(true);
          }}
          disabled={isLoading || !email}
          customContainer={`self-center mt-10`}
        />
        <EmailConfirmationModal
          email={email}
          onPressYes={onPressContinue}
          visible={showPhoneConfirmationModal}
          onCloseModal={() => setShowPhoneConfirmationModal(false)}
        />
        <CustomErrorModal
          errorText={errorText}
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          buttonTitle="CLOSE"
        />

        {!isVisibleKeyboard ? (
          <View className="w-full absolute bottom-0 pb-5">
            <View className="flex-row justify-center">
              <Text
                onPress={() => navigate('PrivacyPolicy')}
                className="text-black text-center underline"
              >
                Privacy Policy
              </Text>
              <Text className="text-black text-center mx-1">|</Text>
              <Text
                onPress={() => navigate('ContactUs')}
                className="text-black text-center underline"
              >
                Contact us
              </Text>
            </View>
          </View>
        ) : null}
      </KeyboardAwareScrollView>
    </View></Screen>
  );
};

export default SignUpScreen;
