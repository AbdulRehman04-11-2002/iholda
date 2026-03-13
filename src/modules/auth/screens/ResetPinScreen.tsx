import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import Input from '../../../components/Input';
import { text } from '../../../theme/text';
import { parseApiError } from '../../../utils/helpers';
import { useResetPinCodeFromCodeMutation } from '../../../services/auth/auth.mutation';

import { AuthStackParamList } from '../AuthStackNavigator';
import { KeyboardAwareScrollView } from '../../../components/keyboard';
import Screen from '../../../components/Screen';
import { buildPasswordPairSchema, validateSchemaErrors } from '../../../utils/passwordValidation';

type ResetPasswordErrors = Partial<Record<'password' | 'rePassword', string>>;

const resetPasswordSchema = buildPasswordPairSchema({
  confirmField: 'rePassword',
});

const ResetPinScreen = () => {
  const { reset } = useNavigation<NavigationProp<AuthStackParamList>>();
  const [password, setPassword] = useState('');
  const [rePassword, setRePassword] = useState('');
  const { mutate, isPending: isLoading, error } = useResetPinCodeFromCodeMutation();
  const passwordErrors = useMemo<ResetPasswordErrors>(
    () =>
      validateSchemaErrors<'password' | 'rePassword'>(resetPasswordSchema, {
        password,
        rePassword,
      }),
    [password, rePassword]
  );

  const disabledButton = Boolean(passwordErrors.password || passwordErrors.rePassword);

  const onConfirm = () => {
    if (passwordErrors.password || passwordErrors.rePassword) {
      return;
    }

    mutate(
      { password: password },
      {
        onSuccess: () => {
          reset({
            index: 0,
            routes: [{ name: 'SignUp' }],
          });
        },
      }
    );
  };

  return (
    <Screen background="#389DD6">
      <KeyboardAwareScrollView>
        <View className="flex-1 bg-blue justify-center px-7">
          <View style={{ gap: 50 }}>
            <View className="">
              <Text className={text({ type: 'b44', class: 'text-white mb-10' })}>
                Reset your password
              </Text>
              <Input
                placeholder="Password"
                onChangeText={setPassword}
                value={password}
                customInputClass="text-white mb-7 py-5 text-18"
                secureTextEntry={true}
              />
              {!!password && !!passwordErrors.password && (
                <Text className="text-red-600 text-md -mt-4 mb-5 px-2">{passwordErrors.password}</Text>
              )}
              <Input
                placeholder="Re-enter"
                onChangeText={setRePassword}
                value={rePassword}
                customInputClass="text-white mb-7 py-5 text-18"
                secureTextEntry={true}
              />
              {!!rePassword && !!passwordErrors.rePassword && (
                <Text className="text-red-600 text-md -mt-4 mb-5 px-2">{passwordErrors.rePassword}</Text>
              )}
            </View>
            <Button
              title="Confirm"
              onPress={onConfirm}
              isLoading={isLoading}
              disabled={disabledButton}
              customContainer={disabledButton ? 'opacity-50 mb-4' : 'mb-4'}
            />
          </View>

          <ErrorModal errorText={parseApiError(error)} />
        </View>
      </KeyboardAwareScrollView>
    </Screen>
  );
};

export default ResetPinScreen;
