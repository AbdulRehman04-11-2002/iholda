import { useState } from 'react';
import { Image, LayoutAnimation, Platform, Text, View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import colors from '../../../theme/colors';
import { text } from '../../../theme/text';
import { verticalScale } from '../../../utils/helpers';
import { AuthStackParamList } from '../AuthStackNavigator';
import CustomErrorModal from '../../../components/ErrorModal/errorModal';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { setTokensAndQueryId, setUserInfo } from '../../../store/auth/userSlice';
import { clearStoredTokens, setStoredTokens } from '../../../services/client/authToken';
import { useSetReferralCodeMutation } from '../../../services/auth/auth.mutation';
import { authApi } from '../../../services/auth/auth.api';
import { getApiErrorMessage } from '../../../services/client/error';
import { KeyboardAwareScrollView } from '../../../components/keyboard';
import Screen from '../../../components/Screen';

const EnterReferralCodeScreen = ({ route }: any) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const { navigate } = useNavigation<NavigationProp<AuthStackParamList>>();
  const { mutate, isPending: isLoading } = useSetReferralCodeMutation();
  const [errorModalText, setErrorModalText] = useState('');
  const dispatch = useDispatch();
  const userInfo: any = useSelector(userSelector);
  const currentUser = userInfo.user ?? route.params?.user;

  const onContinue = () => {
    mutate(
      { referralCode: referralCode.trim(), accessToken: route.params?.token },
      {
        onSuccess: result => {
          if (route.params?.token) {
            setStoredTokens({
              accessToken: route?.params?.token,
              refreshToken: route?.params?.refreshToken,
            });
            dispatch(
              setTokensAndQueryId({
                accessToken: route?.params?.token,
                refreshToken: route?.params?.refreshToken,
              })
            );
            dispatch(
              setUserInfo({
                ...route.params?.user,
                isReferred: true,
                accessToken: route?.params?.token,
                refreshToken: route?.params?.refreshToken,
              })
            );
            void authApi.trackLogin(route.params.token).catch(trackError => {
              console.log('trackLogin failed after referral', trackError);
            });
          }
          navigate('ReferralCodeSuccessful', { result });
        },
        onError: err => {
          const message = getApiErrorMessage(err);
          const isLimitReached =
            typeof message === 'string' &&
            (message === 'Referral limit reached' ||
              message.toLowerCase().includes('referral limit') ||
              message === 'user has already referred 5 users');
          setErrorModalText(
            isLimitReached
              ? 'This referral code has reached the referral limit.'
              : 'Incorrect referral code.'
          );
          setModalVisible(true);
        },
      }
    );
  };

  const onSkip = () => {
    clearStoredTokens();
    dispatch(
      setTokensAndQueryId({
        accessToken: '',
        refreshToken: '',
      })
    );
    navigate('UserWaitList', { accessToken: route?.params?.token });
  };
  if (Platform.OS !== 'ios') LayoutAnimation.easeInEaseOut();
  const imageUri =
    typeof currentUser?.photo === 'string'
      ? currentUser.photo
      : getImageLink(currentUser?.photo?.mediaId);

  return (
    <Screen background="#389DD6">
      <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
        <View className="flex-1 bg-blue px-7 justify-evenly pt-14">
          <Text className={text({ type: 'm18', class: 'text-white text-center mb-8' })}>
            Referral code
          </Text>
          <View className="self-center" style={{ width: 184, height: 120 }}>
            {imageUri && (
              <Image
                source={{ uri: imageUri }}
                className={'w-28 h-28 rounded-3xl border-4 border-white -rotate-30'}
                style={{
                  borderColor: 'white',
                  borderWidth: 4,
                  position: 'absolute',
                  left: 0,
                  top: 0,
                }}
              />
            )}
            <View
              className={
                'w-28 h-28 rounded-3xl border-4 border-white rotate-30 bg-blue justify-center items-center'
              }
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
              }}
            >
              <Text className="text-white text-36">?</Text>
            </View>
          </View>
          <View style={{ height: verticalScale(80) }} />
          <Input
            onChangeText={setReferralCode}
            placeholder="Enter referral code"
            customInputClass="text-20 mx-7"
            placeholderTextColor={colors['white-o-60']}
          />
          <View style={{ height: verticalScale(64) }} />
          <View>
            <Button
              isLoading={isLoading}
              title="Confirm"
              customContainer="self-center"
              type="borderedSolid"
              extraStyles={{ borderWidth: 5, borderColor: 'white', width: 200 }}
              onPress={onContinue}
            />
            <View style={{ height: verticalScale(35) }} />
            <Button
              title="Skip"
              type="ghost"
              customContainer="self-center pb-8"
              onPress={onSkip}
              customTextClass={text({ type: 'm18', class: 'text-white-o-70 ' })}
            />
            <View style={{ height: verticalScale(16) }} />
          </View>
          <CustomErrorModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            errorText={errorModalText}
            buttonTitle="CLOSE"
          />
        </View>
      </KeyboardAwareScrollView>
    </Screen>
  );
};

export default EnterReferralCodeScreen;
