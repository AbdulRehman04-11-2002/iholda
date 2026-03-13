import { useMemo, useRef, useState, version } from 'react';
import {
  Keyboard,
  LayoutAnimation,
  Platform,
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import Input from '../../../components/Input';
import { useKeyboardVisible } from '../../../hooks/useKeyboardVisible';
import { useAuthRegisterMutation } from '../../../services/auth/auth.mutation';
import { clearStoredTokens } from '../../../services/client/authToken';
import { getApiErrorMessage } from '../../../services/client/error';
import { text } from '../../../theme/text';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as yup from 'yup';
import { toast } from 'sonner-native';

import { AuthStackParamList } from '../AuthStackNavigator';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { setTokensAndQueryId } from '../../../store/auth/userSlice';
import CustomErrorModal from '../../../components/ErrorModal/errorModal';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import Screen from '../../../components/Screen';
import { KeyboardAwareScrollView } from '../../../components/keyboard';

const privacyPolicyInfo = [
  {
    section: 'Registration and Account Information',
    content:
      'When you register on iHolda we collect basic information such as your name, email address, and profile picture. Additionally, for account verification purposes, we may collect information to complete the Know Your Customer (KYC) process, including physical meet-up details and identity documents.',
  },
  {
    section: 'User-Generated Content',
    content:
      'To enhance your experience on our platform, we collect content you create, share, or upload, including photos, videos, and quizzes. This content is essential for features like shared moments, Friend Trees, and engagement-based rewards.',
  },
  {
    section: 'Location Information',
    content:
      'We collect your location information to facilitate features such as restaurant discounts and physical meet-ups. This is to better your experience on the app and allow us to show you local businesses and restaurants. Your location data is used solely within the context of our application and is not shared externally without your explicit consent.',
  },
  {
    section: 'Interaction Data',
    content:
      'We collect data on your interactions within the app, including quizzes participated in, products viewed, and connections made. This information is crucial for personalizing your experience and improving our services.',
  },
  {
    section: 'Device Information',
    content:
      'We automatically collect certain information about your device, including device type, operating system, and app version. This data helps us ensure compatibility and provide efficient technical support.',
  },
  {
    section: 'How We Use Your Information',
    content: [
      'To Provide and Improve Services: We use your information to deliver the core functionalities of iHolda, enhance user experience, and continuously improve our services.',
      'Community Engagement: Your data is utilized to facilitate features like Friend Trees, quizzes, and social dining discounts, fostering community engagement and authenticity.',
      'Personalization: We use your interactions and preferences to personalize your in-app experience, including tailored product suggestions and content recommendations.',
      'Account Security: Information collected during the KYC process and device data is used to secure your account and protect it from unauthorized access and impersonation.',
    ],
  },
  {
    section: 'How We Share Your Information',
    content: [
      'With Other Users: Your user-generated content, including shared moments and engagement data, is visible to other users within the app, contributing to a collaborative and engaging community.',
      'With Merchants: If you are a merchant, the information provided during the merchant collaboration process is shared on the platform for promotional purposes.',
      'Legal Compliance and Protection: We may disclose your information to comply with legal obligations, enforce our policies, or protect the rights, property, or safety of [Your App Name], its users, or others.',
    ],
  },
  {
    section: 'Your Choices',
    content: [
      'Account Settings: You have control over the visibility of your information through account settings, allowing you to manage your privacy preferences.',
      'Opt-Out: You can opt-out of certain data collection features within the app, as specified in the settings.',
      'Account deletion: You can choose to either temporarily deactivate your account or permanently delete.',
    ],
  },
  {
    section: 'Security',
    content:
      'We implement industry-standard security measures to protect your information from unauthorized access, disclosure, alteration, and destruction.',
  },
  {
    section: 'Changes to This Policy',
    content:
      'We reserve the right to update this Privacy Policy periodically. We will notify you of any material changes via the app or other communication channels.',
  },
  {
    section: 'Contact Us',
    content:
      'For any questions, concerns, or requests regarding your privacy, please contact us at support@iholda.com.',
  },
  {
    section: 'Agreement',
    content: 'By using iHolda, you agree to the terms outlined in this Privacy Policy.',
  },
  {
    section: 'Contact Information',
    content: 'support@iholda.com | 182 - 184 High Street, E6 2JALondon, United Kingdom',
  },
];

const EULA = () => (
  <>
    <View className="flex-row px-3">
      <View className="bg-black w-[4px] h-[4px] rounded-full mt-[10px]" />
      <Text className="pl-2 leading-6 text-black text-17">
        <Text className="font-Bold">End User License Agreement (EULA):</Text> By registering for
        iHolda, users are required to agree to the terms outlined in our End User License Agreement
        (EULA). This agreement serves as a binding contract between users and iHolda, establishing
        the terms of use, rights, and responsibilities associated with accessing and using our
        services.
      </Text>
    </View>

    <View className="flex-row px-3">
      <View className="bg-black w-[4px] h-[4px] rounded-full mt-[10px]" />
      <Text className="pl-2 leading-6 text-black text-17">
        <Text className="font-Bold">Zero Tolerance Policy:</Text> Our EULA unequivocally states that
        iHolda maintains a strict zero tolerance policy towards objectionable content, abusive
        behavior, or any form of misconduct within our community. This includes, but is not limited
        to, harassment, hate speech, discrimination, threats, or any harmful conduct directed
        towards other users or entities within our community.
      </Text>
    </View>

    <View className="flex-row px-3">
      <View className="bg-black w-[4px] h-[4px] rounded-full mt-[10px]" />
      <Text className="pl-2 leading-6 text-black text-17">
        <Text className="font-Bold">Community Guidelines Enforcement:</Text> Users are expected to
        adhere to the community guidelines outlined in our EULA. Violations of these guidelines may
        result in account suspension or termination, at the discretion of iHolda.
      </Text>
    </View>

    <View className="flex-row px-3">
      <View className="bg-black w-[4px] h-[4px] rounded-full mt-[10px]" />
      <Text className="pl-2 leading-6 text-black text-17">
        <Text className="font-Bold">Reporting Mechanisms:</Text> Our EULA provides clear
        instructions on how users can report objectionable content or abusive behavior encountered
        within our app. Reporting mechanisms are easily accessible and user-friendly within the app,
        empowering users to contribute to the maintenance of a safe and respectful community
        environment. To report or block a disturbing content, users can click on the share button on
        the content which will bring up bottom menu on which users can click on
      </Text>
    </View>

    <View className="flex-row px-3">
      <View className="bg-black w-[4px] h-[4px] rounded-full mt-[10px]" />
      <Text className="pl-2 leading-6 text-black text-17">
        <Text className="font-Bold">Consequences of Violations:</Text> Users who violate the terms
        of our EULA may face disciplinary actions, including but not limited to account suspension,
        content removal, or permanent account termination. iHolda reserves the right to take
        appropriate action against individuals or entities found to be in breach of the EULA.
      </Text>
    </View>

    <View className="flex-row px-3">
      <View className="bg-black w-[4px] h-[4px] rounded-full mt-[10px]" />
      <Text className="pl-2 leading-6 text-black text-17">
        <Text className="font-Bold">User Responsibility:</Text> By agreeing to our EULA, users
        acknowledge their responsibility to contribute positively to our community, uphold the
        values of respect and inclusivity, and refrain from engaging in any behavior that may
        compromise the safety or well-being of others.
      </Text>
    </View>

    <View className="flex-row px-3">
      <View className="bg-black w-[4px] h-[4px] rounded-full mt-[10px]" />
      <Text className="pl-2 leading-6 text-black text-17">
        <Text className="font-Bold">Continuous Review and Updates:</Text> Our EULA is subject to
        periodic review and updates to ensure its effectiveness in maintaining a safe and welcoming
        community environment. Users will be notified of any changes to the EULA, and continued use
        of iHolda constitutes acceptance of the updated terms.
      </Text>
    </View>
  </>
);

const TAndC = () => (
  <>
    <View className="flex-row px-3 pb-2">
      <Text className="pl-2 leading-6 text-black text-17">
        Welcome to iHolda, where community, creativity, and commerce converge. The following Terms
        and Conditions govern your use of our application iHolda. By using our app, you agree to
        comply with these terms, which form a legally binding agreement between you and iHolda.
      </Text>
    </View>

    {[
      {
        head: 'User Eligibility',
        texts: [
          'To use iHolda, you must be at least 16 years old and capable of entering into a legally binding agreement.',
          'Users between 16 and 18 years old must have the consent of a legal guardian.',
        ],
      },
      {
        head: 'Account Registration',
        texts: [
          'You agree to provide accurate, current, and complete information during the registration process.',
          'You are responsible for maintaining the confidentiality of your account credentials.',
        ],
      },
      {
        head: 'User Conduct',
        texts: [
          'You agree to use iHolda for lawful purposes and in accordance with these terms.',
          'Harassment, abuse, or any form of harmful conduct towards other users is strictly prohibited.',
        ],
      },
      {
        head: 'Content Guidelines',
        texts: [
          'You retain ownership of the content you create and share on iHolda.',
          'Content that violates the rights of others or our community guidelines may be removed.',
        ],
      },
      {
        head: 'Merchants and Collaborations',
        texts: [
          'Merchants must adhere to our Merchant Guidelines when showcasing and selling products on iHolda.',
          'Collaborations with users for product promotion must be transparent and within the apps guidelines.',
        ],
      },
      {
        head: 'Privacy and Data',
        texts: [
          'Your privacy is important to us. Please review our Privacy Policy for details on how we collect, use, and protect your information.',
          'You agree to the terms outlined in our Privacy Policy by using iHolda.',
        ],
      },
      {
        head: 'Intellectual Property',
        texts: [
          'iHolda and its content are protected by intellectual property laws.',
          'Users must respect the intellectual property rights of others.',
        ],
      },
      {
        head: 'Termination',
        texts: [
          'We reserve the right to terminate or suspend your account for violations of these terms or for any reason at our discretion.',
          'Termination does not release you from any obligations outlined in these terms.',
        ],
      },
      {
        head: 'Changes to Terms',
        texts: [
          'We may update these terms periodically. Continued use of iHolda constitutes acceptance of the updated terms.',
          'We will notify users of material changes via the app or other communication channels.',
        ],
      },
      {
        head: 'Dispute Resolution',
        texts: [
          'Any disputes arising from or related to these terms will be resolved through arbitration.',
          'Users waive the right to participate in class action lawsuits.',
        ],
      },
      {
        head: 'Contact Us',
        texts: [
          'For questions, concerns, or inquiries about these terms, please contact us at support@iholda.com.',
          'By using iHolda, you agree to abide by these Terms and Conditions.',
          'The iHolda Team',
        ],
      },
    ].map(e => (
      <View className="flex-row px-3">
        <View className="bg-black w-[4px] h-[4px] rounded-full mt-[10px]" />
        <View>
          <Text className="pl-2 leading-6 text-black text-17 font-Bold">{e.head}:</Text>
          {e.texts.map(el => (
            <View className="flex-row px-3">
              <View className="bg-black w-[4px] h-[4px] rounded-full mt-[11px]" />
              <Text className="pl-2 leading-6 text-black text-17">
                <Text>{el}</Text>
              </Text>
            </View>
          ))}
        </View>
      </View>
    ))}
  </>
);

const PrivacyPolicy = () => (
  <>
    <View className="flex-row px-3 pb-2">
      <Text className="pl-2 leading-6 text-black text-17">
        Welcome to iHolda, where your privacy and security are our top priorities. This Privacy
        Policy outlines how we collect, use, disclose, and safeguard your personal information when
        you use our application iHolda.
      </Text>
    </View>
    <Text className="pl-2 leading-6 text-black text-17 font-Bold"> Information We Collect:</Text>

    {privacyPolicyInfo.map((e, i) => (
      <View className="flex-row px-3">
        {/* <View className="bg-black w-[4px] h-[4px] rounded-full mt-[10px]" /> */}
        <View>
          <Text className="leading-6 text-black text-17 font-Bold">
            {i + 1}
            {'. '}
            {e.section}:
          </Text>
          {Array.isArray(e.content) ? (
            e.content.map(el => (
              <View className="flex-row px-3">
                <View className="bg-black w-[4px] h-[4px] rounded-full mt-[11px]" />
                <Text className="pl-2 leading-6 text-black text-17">
                  <Text>{el}</Text>
                </Text>
              </View>
            ))
          ) : (
            <Text className="leading-6 text-black text-17">{e.content}</Text>
          )}
        </View>
      </View>
    ))}
  </>
);

const contents: any = {
  EULA: EULA,
  TAndC: TAndC,
  PrivacyPolicy: PrivacyPolicy,
};
const titles: any = {
  EULA: 'EULA terms and conditions',
  TAndC: 'iHolda terms and conditions',
  PrivacyPolicy: 'iHolda privacy policy',
};

const MIN_PASSWORD_LENGTH = 6;

const unlockPasswordSchema = yup.object({
  password: yup
    .string()
    .required('Password is required.')
    .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
    .matches(/[A-Z]/, 'Password must include at least one uppercase letter.')
    .matches(/\d/, 'Password must include at least one number.'),
  rePassword: yup
    .string()
    .required('Please re-enter your password.')
    .oneOf([yup.ref('password')], 'Passwords do not match.'),
});

type PasswordValidationErrors = {
  password?: string;
  rePassword?: string;
};

const resolveRegisterErrorMessage = (error: any) => {
  const directMessage =
    typeof error?.message === 'string' && error.message.trim().length ? error.message : '';

  if (directMessage) {
    try {
      const parsed = JSON.parse(directMessage);
      const parsedMessage =
        typeof parsed?.message === 'string' && parsed.message.trim().length
          ? parsed.message
          : typeof parsed?.data === 'string' && parsed.data.trim().length
          ? parsed.data
          : '';
      if (parsedMessage) return parsedMessage;
    } catch {
      return directMessage;
    }
  }

  return getApiErrorMessage(error) || 'Something went wrong. Please try again.';
};

const validateUnlockPassword = (password: string, rePassword: string): PasswordValidationErrors => {
  try {
    unlockPasswordSchema.validateSync(
      { password, rePassword },
      {
        abortEarly: false,
      }
    );
    return {};
  } catch (validationError) {
    if (!(validationError instanceof yup.ValidationError)) {
      return {};
    }

    const nextErrors: PasswordValidationErrors = {};
    for (const err of validationError.inner) {
      if (!err.path || !err.message || nextErrors[err.path as keyof PasswordValidationErrors]) continue;
      nextErrors[err.path as keyof PasswordValidationErrors] = err.message;
    }

    return nextErrors;
  }
};

const CreateUnlockPinScreen = () => {
  if (Platform.OS === 'android') LayoutAnimation.linear();
  const isVisibleKeyboard = useKeyboardVisible();
  const { navigate }: any = useNavigation<NavigationProp<AuthStackParamList>>();
  const [password, setPassword] = useState('');
  const [rePassword, setRePassword] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [errorText, setErrorText] = useState('');
  const { mutate, isPending: isLoading, error } = useAuthRegisterMutation();
  const passwordErrors = useMemo(
    () => validateUnlockPassword(password, rePassword),
    [password, rePassword]
  );
  const disabledButton = Boolean(passwordErrors.password || passwordErrors.rePassword);
  const userInfo = useSelector(userSelector);
  const [content, setContent] = useState('');
  const dispatch = useAppDispatch();

  const snapPoints = useMemo(() => ['90%'], []);
  const bottomSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);

  const ContentToRender = contents[content];
  const TitleToRender = titles[content];

  const onPenSheet = (entry: string) => {
    setContent(entry);
    bottomSheetRef.current?.expand();
  };

  const closeSheet = () => {
    bottomSheetRef.current?.close();
  };

  const onConfirm = () => {
    if (passwordErrors.password || passwordErrors.rePassword) {
      setErrorText(passwordErrors.password || passwordErrors.rePassword || 'Please check your password.');
      setModalVisible(true);
      return;
    }

    console.log(userInfo);
    const resolvedUsername = userInfo?.username || userInfo?.user?.userName;
    const resolvedEmail = userInfo?.email || userInfo?.user?.email;

    if (!resolvedUsername || !resolvedEmail) {
      setErrorText('Missing username or email. Please go back and complete registration details.');
      setModalVisible(true);
      return;
    }

    mutate(
      {
        username: resolvedUsername,
        email: resolvedEmail,
        password: password,
        photo: userInfo?.userImage,
      },
      {
        onSuccess: result => {
          console.log('', result, '🚀 ~ onConfirm ~ result:');
          const isSuccess =
            result?.status === true ||
            result?.code === 200 ||
            result?.code === '200' ||
            result?.statusCode === 200;

          if (isSuccess && result?.accessToken) {
            navigate('EnterReferralCode', {
              token: result?.accessToken,
              refreshToken: result?.refreshToken,
              user: result?.data?.user,
            });
            return;
          }

          setErrorText(
            typeof result?.msg === 'string' && result.msg.trim().length
              ? result.msg
              : typeof result?.message === 'string' && result.message.trim().length
              ? result.message
              : 'Registration succeeded but could not continue. Please try again.'
          );
          setModalVisible(true);
        },
        onError: (data: any) => {
          console.log('🚀 ~ onConfirm ~ data:', data);
          const resolvedMessage = resolveRegisterErrorMessage(data);
          toast.error(resolvedMessage);
          setErrorText(resolvedMessage);
          setModalVisible(true);
        },
      }
    );
  };

  return (
    <Screen statusBarStyle="dark-content">
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          backgroundColor: '#009ad6',
        }}
      >
        <View className="flex-1 px-7">
          {/* mb-20 */}
          <View className="pt-28">
            <Text
              className={text({
                type: isVisibleKeyboard ? 'b32' : 'b44',
                class: 'text-white mb-10',
              })}
            >
              Create your unlock password
            </Text>
            <Input
              returnKeyType={Platform.OS === 'ios' ? 'done' : undefined}
              placeholder="Password"
              onChangeText={e => setPassword(e)}
              customInputClass="text-white mb-2 py-5 text-18"
              secureTextEntry={true}
            />
            {!!password && !!passwordErrors.password && (
              <Text className="text-red-600 text-md mb-5 px-2">
                {passwordErrors.password}
              </Text>
            )}
            <Input
              returnKeyType={Platform.OS === 'ios' ? 'done' : undefined}
              placeholder="Re-enter"
              secureTextEntry={true}
              onChangeText={e => {
                setRePassword(e);
              }}
              customInputClass="text-white py-5 text-18"
            />
            {!!rePassword && !!passwordErrors.rePassword && (
              <Text className="text-red-600 text-md mt-2 px-2">{passwordErrors.rePassword}</Text>
            )}
          </View>
          {/* <View style={{ height: !isVisibleKeyboard ? 0 : 128 }} /> */}

          <Text className="text-white font-Regular text-[12px] mb-8 mt-auto px-2">
            By Confirming and creating your account, you agree to iHolda’s{' '}
            <Text onPress={() => onPenSheet('EULA')} className="font-Bold text-black underline ">
              EULA Terms and conditions,
            </Text>{' '}
            <Text onPress={() => onPenSheet('TAndC')} className="font-Bold text-black underline ">
              Terms and conditions of use{' '}
            </Text>
            and{' '}
            <Text
              onPress={() => onPenSheet('PrivacyPolicy')}
              className="font-Bold text-black underline "
            >
              Privacy policies
            </Text>
            . iHolda will not tolerate any objectionable content or users with abusive behaviours on
            this platform and any user who is found to go against these terms will have their
            account suspended or terminated.
          </Text>
          <Button
            title="Confirm"
            onPress={onConfirm}
            isLoading={isLoading}
            disabled={disabledButton}
            customContainer={disabledButton ? 'opacity-50 mb-10' : 'mb-10'}
          />
          <CustomErrorModal
            errorText={errorText}
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            buttonTitle="CLOSE"
          />
          {/* <ErrorModal errorText={parseApiError(error)} /> */}

          <BottomSheet
            enableContentPanningGesture={true}
            ref={bottomSheetRef}
            index={-1}
            snapPoints={snapPoints}
            // onChange={handleSheetChanges}
            handleIndicatorStyle={{ display: 'none' }}
            handleStyle={{ display: 'none' }}
            style={{
              borderRadius: 25,
              overflow: 'hidden',
            }}
            enablePanDownToClose
            // index={0}
            // snapPoints={snapPoints}
          >
            <View style={styles.contentContainer}>
              <TouchableOpacity
                onPress={closeSheet}
                className="bg-[#F1F1F1] rounded-full p-[2px] mt-5 ml-7"
              >
                <Ionicons size={25} name="close-outline" color="#545454" />
              </TouchableOpacity>
              <Text style={styles.containerHeadline}>{TitleToRender}</Text>
              <BottomSheetScrollView>
                <>{ContentToRender ? <ContentToRender /> : null}</>
              </BottomSheetScrollView>
            </View>
          </BottomSheet>
        </View>
      </KeyboardAwareScrollView>
    </Screen>
  );
};

export default CreateUnlockPinScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    alignItems: 'flex-start',
  },
  containerHeadline: {
    fontSize: 22,
    fontWeight: '700',
    padding: 20,
    textAlign: 'center',
    width: '100%',
  },
});
