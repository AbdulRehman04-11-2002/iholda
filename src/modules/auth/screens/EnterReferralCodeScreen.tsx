import { useState, useEffect } from 'react';
import { Image, LayoutAnimation, Platform, Text, View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import Input from '../../../components/Input';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import colors from '../../../theme/colors';
import { text } from '../../../theme/text';
import { Image as ImageCompresor } from 'react-native-compressor';
import { verticalScale } from '../../../utils/helpers';
import { AuthStackParamList } from '../AuthStackNavigator';
import CustomErrorModal from '../../../components/ErrorModal/errorModal';
import mime from 'mime';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { setTokensAndQueryId, setUserInfo } from '../../../store/auth/userSlice';
import { clearStoredTokens, setStoredTokens } from '../../../services/client/authToken';
import { API_BASE_URL } from '../../../services/client/baseUrl';
import { useSetReferralCodeMutation } from '../../../services/auth/auth.mutation';
import { authApi } from '../../../services/auth/auth.api';
import { KeyboardAwareScrollView } from '../../../components/keyboard';
import Screen from '../../../components/Screen';

const EnterReferralCodeScreen = ({ route }: any) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const { navigate } = useNavigation<NavigationProp<AuthStackParamList>>();
  const { mutate, isPending: isLoading } = useSetReferralCodeMutation();
  const [errorModalText, setErrorModalText] = useState('');
  const userImage = useSelector(userSelector);
  const dispatch = useDispatch();
  const userInfo: any = useSelector(userSelector);

  async function postData(url = '', data: FormData) {
    const response = await fetch(url, {
      method: 'Put',
      headers: {
        accessToken: route.params?.token,
      },
      body: data,
    });
    return { ...(await response.json()), status: response.status };
  }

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
        onError: (err: any) => {
          const message =
            typeof err?.message === 'string'
              ? err.message
              : err?.response?.data?.data ??
                err?.response?.data?.message ??
                err?.response?.data?.msg ??
                '';
          const isLimitReached =
            typeof message === 'string' &&
            (message === 'Referral limit reached' ||
              message.toLowerCase().includes('referral limit') ||
              message === 'user has already referred 5 users');
          setErrorModalText(
            isLimitReached ? 'This referral code has reached the referral limit.' : 'Incorrect referral code.'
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

  useEffect(() => {
    if (userInfo.userImage) {
      ImageCompresor.compress(userInfo.userImage, {
        progressDivider: 10,
        downloadProgress: progress => {
          console.log('downloadProgress: ', progress);
        },
      }).then(result => {
        const formData1 = new FormData();
        formData1.append(
          'firstName',
          userInfo.username ? userInfo.username : userInfo.user.userName
        );
        formData1.append('address', 'none');
        formData1.append(
          'userName',
          userInfo.username ? userInfo.username : userInfo.user.userName
        );
        formData1.append('socialLinks[0][platform]', 'facebook');
        formData1.append('socialLinks[0][link]', '');
        formData1.append('socialLinks[2][platform]', 'tiktok');
        formData1.append('socialLinks[2][link]', '');
        formData1.append('socialLinks[3][platform]', 'youtube');
        formData1.append('socialLinks[3][link]', '');
        formData1.append('socialLinks[4][platform]', 'twitter');
        formData1.append('socialLinks[4][link]', '');
        formData1.append('socialLinks[5][platform]', 'instagram');
        formData1.append('socialLinks[5][link]', '');
        formData1.append('socialLinks[1][platform]', 'website');
        formData1.append('socialLinks[1][link]', '');
        const image: any = {
          name: result.split('/').pop(),
          type: mime.getType(result),
          uri: result,
        };
        formData1.append('photo', image);

        postData(`${API_BASE_URL}user`, formData1);
      });
    }
  }, []);
  if (Platform.OS !== 'ios') LayoutAnimation.easeInEaseOut();
  const imageUri = userImage.userImage || getImageLink(userInfo.user?.photo?.mediaId);

  return (
    <Screen statusBarStyle="dark-content"><KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
      <View className="flex-1 bg-blue px-7 justify-evenly pt-14">
        <Text className={text({ type: 'm18', class: 'text-white text-center mb-8' })}>
          Referral code
        </Text>
        <View className="flex-row self-center">
          {imageUri && (
            <Image
              source={{ uri: imageUri }}
              className={'w-28 h-28 rounded-3xl border-4 border-white -rotate-30'}
              style={{ borderColor: 'white', borderWidth: 4 }}
            />
          )}
          <View
            className={
              'w-28 h-28 rounded-3xl border-4 border-white rotate-30 -left-8 top-2 bg-blue justify-center items-center'
            }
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
    </KeyboardAwareScrollView></Screen>
  );
};

export default EnterReferralCodeScreen;
