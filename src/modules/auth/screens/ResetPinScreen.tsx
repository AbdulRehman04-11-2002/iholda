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
import { useMutation } from 'react-query';
import Api from '../../../services/Api';
import { text } from '../../../theme/text';
import { parseApiError } from '../../../utils/helpers';

import { AuthStackParamList } from '../AuthStackNavigator';

const ResetPinScreen = () => {
  const { params } = useRoute<RouteProp<AuthStackParamList, 'ResetPin'>>();
  const { dispatch, reset } = useNavigation<NavigationProp<AuthStackParamList>>();
  const [pin, setPin] = useState('');
  const [rePin, setRePin] = useState('');
  const { mutate, isLoading, error } = useMutation(Api.resetPinCodeFromCode);

  const disabledButton = !pin || !rePin || pin !== rePin;

  const onConfirm = () => {
    console.log(params.resetToken, 'resetToken');
    mutate(
      { pin: Number(pin), phoneNumber: params.phone, resetToken: params.resetToken },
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
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View className="flex-1 bg-blue justify-center px-7">
        {/* <KeyboardAvoidingView behavior="position"> */}
        <View style={{ gap: 50 }}>
          <View className="">
            <Text className={text({ type: 'b44', class: 'text-white mb-10' })}>Reset your pin</Text>
            <Input
              maxLength={4}
              placeholder="Pin"
              onChangeText={setPin}
              keyboardType="number-pad"
              customInputClass="text-white mb-7 py-5 text-18"
            />
            <Input
              maxLength={4}
              placeholder="Re-enter"
              onChangeText={setRePin}
              keyboardType="number-pad"
              customInputClass="text-white mb-7 py-5 text-18"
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
    </ScrollView>
  );
};

export default ResetPinScreen;
