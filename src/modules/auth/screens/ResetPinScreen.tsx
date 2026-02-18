import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import {
  NavigationProp,
  RouteProp,
  StackActions,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import Input from '../../../components/Input';
import { text } from '../../../theme/text';
import { parseApiError } from '../../../utils/helpers';
import { useResetPinCodeFromCodeMutation } from '../../../services/auth/auth.mutation';

import { AuthStackParamList } from '../AuthStackNavigator';
import Screen from '../../../components/Screen';

const ResetPinScreen = () => {
  const { params } = useRoute<RouteProp<AuthStackParamList, 'ResetPin'>>();
  const { dispatch, reset } = useNavigation<NavigationProp<AuthStackParamList>>();
  const [password, setPassword] = useState('');
  const [rePassword, setRePassword] = useState('');
  const { mutate, isPending: isLoading, error } = useResetPinCodeFromCodeMutation();

  const disabledButton = !password || !rePassword || password !== rePassword;

  const onConfirm = () => {
    mutate(
      { password: password },
      {
        onSuccess: () => {
          reset({
            index: 0,
            routes: [{ name: 'SignUp' }],
          });
          // dispatch(StackActions.popToTop());
        },
      }
    );
  };

  return (
    <Screen statusBarStyle="dark-content"><ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View className="flex-1 bg-blue justify-center px-7">
        {/* <KeyboardAvoidingView behavior="position"> */}
        <View style={{ gap: 50 }}>
          <View className="">
            <Text className={text({ type: 'b44', class: 'text-white mb-10' })}>
              Reset your password
            </Text>
            <Input
              placeholder="Password"
              onChangeText={setPassword}
              customInputClass="text-white mb-7 py-5 text-18"
              secureTextEntry={true}
            />
            <Input
              placeholder="Re-enter"
              onChangeText={setRePassword}
              customInputClass="text-white mb-7 py-5 text-18"
              secureTextEntry={true}
            />
          </View>
          <Button
            title="Confirm"
            onPress={onConfirm}
            isLoading={isLoading}
            disabled={disabledButton}
            customContainer={disabledButton ? 'opacity-50 mb-4' : 'mb-4'}
          />
        </View>

        {/* </KeyboardAvoidingView> */}
        <ErrorModal errorText={parseApiError(error)} />
      </View>
    </ScrollView></Screen>
  );
};

export default ResetPinScreen;
