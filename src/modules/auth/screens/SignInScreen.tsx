import { useState } from 'react';
import { Platform, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { RouteProp, useRoute } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import Input from '../../../components/Input';
import { text } from '../../../theme/text';

import { AuthStackParamList } from '../AuthStackNavigator';
import OtpPhoneConfirmationModal from '../components/OtpEmailConfirmationModal';
import { useSignInActions } from '../hooks/useSignInActions';
import CustomErrorModal from '../../../components/ErrorModal/errorModal';
import { AppKeyboardAvoidView } from '../../../components/keyboard';
import Screen from '../../../components/Screen';

const SignInScreen = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { params } = useRoute<RouteProp<AuthStackParamList, 'SignIn'>>();
  const {
    password,
    setPassword,
    onSignIn,
    isLoading,
    errorMessage,
    animatedTextStyle,
    sendCodeErrorMessage,
    isSendCodeLoading,
    showConfirmationModal,
    animatedSpaceHeightStyle,
    setShowConfirmationModal,
    onPressConfirmOtpConfirmationModal,
    errorText,
    modalVisible,
    setModalVisible,
  } = useSignInActions();
  const signInEmail = params?.email ?? '';

  return (
    <Screen background="#389DD6">
      <AppKeyboardAvoidView>
        <Animated.View
          className={'flex-1 bg-blue justify-center px-7 pt-10'}
          style={{ paddingTop: 40 }}
        >
          <View>
            <Animated.Text
              className={text({ type: 'b44', class: 'text-white' })}
              style={animatedTextStyle}
            >
              Enter your password
            </Animated.Text>
          </View>
          <Animated.View className="h-20" style={animatedSpaceHeightStyle} />
          <View>
            <View className="relative">
            <Input
              value={password}
              returnKeyType={Platform.OS === 'ios' ? 'done' : undefined}
              onChangeText={setPassword}
              placeholder="password"
              customInputClass="text-white py-5 text-18 text-center pr-12"
              secureTextEntry={!showPassword}
              rightIcon={
                <View style={{ padding: 6, marginRight: 6 }}>
                  <Ionicons
                    size={26}
                    color="white"
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  />
                </View>
              }
              onPressRightIcon={() => setShowPassword(prev => !prev)}
            />
            </View>
            <Animated.View className="h-20" style={animatedSpaceHeightStyle} />
            <Button
              type="solid"
              title="Login"
              onPress={onSignIn}
              isLoading={isLoading}
              disabled={isLoading}
            />
          </View>
          <Animated.View className="h-20" style={animatedSpaceHeightStyle} />
          <Button
            type="ghost"
            title="forgot password?"
            onPress={() => setShowConfirmationModal(true)}
            customTextClass={text({ type: 'r20', class: 'text-white mb-4' })}
          />
          {/* Only show ErrorModal when message modal (CustomErrorModal) is not visible - avoids duplicate modals */}
          <ErrorModal errorText={modalVisible ? undefined : errorMessage} />
          <OtpPhoneConfirmationModal
            phoneNumber={signInEmail}
            visible={showConfirmationModal}
            errorText={sendCodeErrorMessage || ''}
            isLoading={isSendCodeLoading}
            onPressConfirm={() =>
              onPressConfirmOtpConfirmationModal({
                email: signInEmail,
              })
            }
            onCloseModal={() => setShowConfirmationModal(false)}
          />
          <CustomErrorModal
            errorText={errorText}
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            buttonTitle="CLOSE"
          />
        </Animated.View>
      </AppKeyboardAvoidView>
    </Screen>
  );
};

export default SignInScreen;
