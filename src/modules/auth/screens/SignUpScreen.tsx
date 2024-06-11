import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useLoadCountries } from '../../../hooks/useLoadContries';
import { useMutation } from 'react-query';
import Api from '../../../services/Api';
import { CountryCodeType } from '../../../types/AuthTypes';
import { INITIAL_SELECTED_COUNTRY } from '../../../utils/fixtures';
import AntDesign from 'react-native-vector-icons/AntDesign';

import { AuthStackParamList } from '../AuthStackNavigator';
import CountriesModal from '../components/CountriesModal';
import PhoneConfirmationModal from '../components/PhoneConfirmationModal';
import PhoneInput from '../components/PhoneInput';
import { setCountryCode } from '../../../store/auth/userSlice';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { height, verticalScale } from '../../../utils/helpers';
import CustomErrorModal from '../../../components/ErrorModal/errorModal';
import { text } from '../../../theme/text';
import Toast from 'react-native-toast-message';
import auth, { firebase } from '@react-native-firebase/auth';
import { useKeyboardVisible } from '../../../hooks/useKeyboardVisible';
import { storage } from '../../../../App';

const SignUpScreen = ({ route }: any) => {
  const { countries } = useLoadCountries();
  const [phoneNumber, setPhoneNumber] = useState(route?.params?.phoneNumber ?? '5468167196');
  const [showCountriesModal, setShowCountriesModal] = useState(false);
  const { navigate, goBack } = useAppNavigation<NavigationProp<AuthStackParamList>>();
  const [showPhoneConfirmationModal, setShowPhoneConfirmationModal] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<CountryCodeType>(
    route?.params?.selectedCountry ?? INITIAL_SELECTED_COUNTRY
  );
  const [isLoading, setIsLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [errorText, setErrorText] = useState('');
  const isVisibleKeyboard = useKeyboardVisible();
  // const isSelectScreen = route?.params?.isSelectScreen;
  const dispatch = useAppDispatch();
  const isSmallScreen = height < 700;

  const { mutate } = useMutation(Api.verifyPhoneBeforeRegister, {
    onSuccess: async data => {
      setIsLoading(true);
      if (data.navigateTo === 'ConfirmOtp') {
        try {
          const formattedPhone = `${selectedCountry.phone}${phoneNumber}`;
          const storedVerificationId = storage.getString('verificationId');
          const storedPhoneNumber = storage.getString('phoneNumber');
          const storedCreatedAt = storage.getString('createdAt');
          if (storedVerificationId && storedPhoneNumber === formattedPhone && storedCreatedAt) {
            const createdAt = new Date(storedCreatedAt);
            const now = new Date();
            const diff = (now.getTime() - createdAt.getTime()) / 1000;

            if (diff < 600) {
              setIsLoading(false);
              navigate('ConfirmOtp', {
                verificationId: storedVerificationId,
                method: 'SMS',
                numWithoutCountryCode: phoneNumber,
                selectedCountry,
                updatedAt: storedCreatedAt,
                formattedPhone: formattedPhone.substring(1, formattedPhone.length),
              });
              return;
            } else {
              storage.delete('verificationId');
              storage.delete('phoneNumber');
              storage.delete('createdAt');
            }
          }
          console.log("🚀 ~ SignUpScreen ~ formattedPhone:", formattedPhone)

          const confirmation = await auth()
            .verifyPhoneNumber(formattedPhone)
            .on('state_changed', phoneAuthSnapshot => {
              console.log('Snapshot state: ', phoneAuthSnapshot);
              if (phoneAuthSnapshot.state === 'error') {
                setIsLoading(false);
                const errorMessage =
                  phoneAuthSnapshot?.error?.code === 'auth/invalid-phone-number'
                    ? 'Invalid Phone Number. Please enter a valid phone number.'
                    : 'Failed to send OTP. Please try again.';
                setErrorText(errorMessage);
                setModalVisible(true);
                return;
              }
              if (phoneAuthSnapshot.state === 'sent') {
                console.log(phoneAuthSnapshot, 'confirmationFirebase');
                storage.set('verificationId', phoneAuthSnapshot.verificationId);
                storage.set('phoneNumber', formattedPhone);
                storage.set('createdAt', new Date().toISOString());

                setIsLoading(false);
                navigate('ConfirmOtp', {
                  verificationId: phoneAuthSnapshot.verificationId,
                  method: 'SMS',
                  numWithoutCountryCode: phoneNumber,
                  selectedCountry,
                  formattedPhone,
                });
                return;
              }
            });
        } catch (error) {
          setIsLoading(false);
          setErrorText('Failed to send OTP. Please try again.');
          setModalVisible(true);
        }
        return;
      }
      if (data.navigateTo === 'SignIn') {
        const formattedPhone = `${selectedCountry.phone}${phoneNumber}`;
        navigate('SignIn', {
          phone: formattedPhone.substring(1, formattedPhone.length),
          numWithoutCountryCode: phoneNumber,
          selectedCountry,
        });
        setIsLoading(false);
        return;
      }
    },
    onError: async (error: any) => {
      setIsLoading(false);
      setErrorText('Invalid phone number');
      setModalVisible(true);
    },
  });

  useEffect(() => {
    if (selectedCountry !== INITIAL_SELECTED_COUNTRY && !route?.params?.phoneNumber) {
      setPhoneNumber('');
    }
  }, [selectedCountry]);

  const onPressContinue = () => {
    if (phoneNumber.length < 4) {
      return;
    }
    setShowPhoneConfirmationModal(false);

    const formattedPhone = `${selectedCountry.phone}${phoneNumber}`;
    const formattedPhoneWithoutPlus = formattedPhone.replace(/\+/g, '');

    dispatch(
      setCountryCode({
        countryCode: selectedCountry.countryCode,
        phone: formattedPhoneWithoutPlus,
      })
    );
    mutate({
      phone: formattedPhone.substring(1, formattedPhone.length).toString(),
    });
  };

  return (
    <View className="pt-10 bg-blue flex-1 px-7 justify-center">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          marginTop: isSmallScreen ? verticalScale(80) : verticalScale(120),
          flexGrow: 1,
        }}>
        <Text
          className="mb-16"
          style={{
            fontSize: isSmallScreen ? 42 : 48,
            color: 'white',
            fontWeight: '600',
          }}>
          Enter your{'\n'}Phone Number
        </Text>
        <PhoneInput
          value={phoneNumber}
          editable={!isLoading}
          onChangeText={setPhoneNumber}
          selectedCountry={selectedCountry}
          onPressCountryCode={() => setShowCountriesModal(true)}
        />
        <Button
          title={'Continue'}
          type="borderedSolid"
          extraStyles={{ borderWidth: 5, borderColor: 'white', width: 190 }}
          isLoading={isLoading}
          onPress={() => {
            setShowPhoneConfirmationModal(true);
          }}
          disabled={isLoading || !phoneNumber || phoneNumber.length < 4}
          customContainer={`self-center mt-10 ${phoneNumber.length < 4 && ' opacity-40'} `}
        />
        <CountriesModal
          countries={countries}
          visible={showCountriesModal}
          onCloseModal={() => setShowCountriesModal(false)}
          onPressCountry={value => setSelectedCountry(value)}
        />
        <PhoneConfirmationModal
          phoneNumber={phoneNumber}
          onPressYes={onPressContinue}
          countryCode={selectedCountry.phone}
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
                className="text-black text-center underline">
                Privacy Policy
              </Text>
              <Text className="text-black text-center mx-1">|</Text>
              <Text
                onPress={() => navigate('ContactUs')}
                className="text-black text-center underline">
                Contact us
              </Text>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
};

export default SignUpScreen;
