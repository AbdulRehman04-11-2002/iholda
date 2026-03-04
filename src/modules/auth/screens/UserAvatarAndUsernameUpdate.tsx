import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  Text,
  View,
} from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import Icons from '../../../components/Icons';
import Input from '../../../components/Input';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useKeyboardVisible } from '../../../hooks/useKeyboardVisible';
import usePickImage from '../../../hooks/usePickImage';
import { setUserImageAndUsername } from '../../../store/auth/userSlice';
import colors from '../../../theme/colors';
import { text } from '../../../theme/text';
import { units } from '../../../utils/helpers';
import { useCheckUsernameMutation } from '../../../services/auth/auth.mutation';
import { useUploadImageMutation } from '../../../services/media/media.mutation';

import { AuthStackParamList } from '../AuthStackNavigator';
import { useAnimatedComponentStyle } from '../hooks/useAnimatedComponentStyle';
import AppKeyboardAvoidView from '../../../components/AppKeyboardAvoidView';
import Header from '../../../components/Header/Header';
import { KeyboardAwareScrollView } from '../../../components/keyboard';
import Screen from '../../../components/Screen';

const UserAvatarAndUsernameUpdate = () => {
  const dispatch = useAppDispatch();
  const [username, setUsername] = useState('');
  const [imagePickerError, setImagePickerError] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const { navigate } = useAppNavigation<NavigationProp<AuthStackParamList>>();
  const { pickImage, pickedImage, pickingLoading } = usePickImage();

  const isVisibleKeyboard = useKeyboardVisible();
  const { Spacing } = useAnimatedComponentStyle({
    customSize: 176,
  });

  const onUsernameChange = (newUsername: string) => {
    if (!newUsername.startsWith('@')) {
      setUsername(`@${newUsername}`);
    } else {
      setUsername(newUsername);
    }
  };

  const uploadImage = useUploadImageMutation();

  const usernameUpdate = useCheckUsernameMutation();

  const onContinue = async () => {
    try {
      if (!pickedImage?.uri) {
        setImagePickerError('No image selected');
        return;
      }

      const cloudinaryUrl = await uploadImage.mutateAsync({
        uri: pickedImage.uri,
        type: 'image/jpeg',
        name: 'profile_image.jpg',
      });

      setUploadedImageUrl(cloudinaryUrl);

      // Only proceed if image upload was successful
      if (cloudinaryUrl) {
        // After successful image upload, update the username
        const cleanedUsername = username.replace('@', '');
        usernameUpdate.mutate(
          { username: cleanedUsername },
          {
            onSuccess: (res: any) => {
              if (res?.status) {
                dispatch(
                  setUserImageAndUsername({
                    username: cleanedUsername,
                    image: cloudinaryUrl || '',
                  })
                );

                navigate('CreateUnlockPin');
              }
            },
            onError: (error: any) => {
              console.log(cleanedUsername, 'username');
              console.log('Error updating username:', error);
            },
          }
        );
      }
    } catch (error: any) {
      console.error('Error in onContinue:', error);
      // Error is already handled by the mutation's onError callback
      // But we can add additional handling here if needed
      const errorMessage =
        typeof error === 'string' ? error : error?.message || 'An error occurred';
      setImagePickerError(errorMessage);
    }
  };

  const handlePickImage = async () => {
    try {
      setImagePickerError(null);
      await pickImage();
    } catch (error: any) {
      console.log('Image picker error:', error);
      const errorMessage =
        typeof error === 'string'
          ? error
          : error?.message || 'Failed to pick image. Please try again.';
      setImagePickerError(errorMessage);
    }
  };

  const mutationError = 'error' in usernameUpdate ? usernameUpdate.error : undefined;
  const errorMessage = mutationError
    ? typeof mutationError === 'string'
      ? mutationError
      : (mutationError as any)?.response?.data?.data?.message ??
        (mutationError as any)?.response?.data?.message ??
        (mutationError as any)?.message?.message ??
        (mutationError as any)?.message ??
        'An error occurred'
    : undefined;

  const confirmMutationErrorMessage =
    errorMessage === 'User already exists'
      ? 'This username is already taken. Please choose another.'
      : errorMessage;

  const isContinueButtonDisabled = !username || /\s/.test(username) || !pickedImage?.uri;
  const isLoading = uploadImage.isPending || usernameUpdate.isPending;

  return (
    <Screen statusBarStyle="dark-content"><AppKeyboardAvoidView>
      <View style={{ flex: 1, backgroundColor: colors.blue, paddingHorizontal: 28 }}>
        <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
          <View style={{ marginBottom: 40 }}>
            <Header showBackIcon backIconColor="white" />
          </View>

          <View style={{ width: '100%' }}>
            <Text
              className={text({ type: 'b20' })}
              style={{ textAlign: 'center', marginBottom: 24, color: 'white' }}
            >
              Profile picture
            </Text>

            <Pressable
              onPress={handlePickImage}
              style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
            >
              <View
                style={{
                  borderWidth: 4,
                  borderColor: colors.dustGray,
                  borderRadius: 88,
                  overflow: 'hidden',
                  backgroundColor: colors.altoGray,
                  width: 176,
                  height: 176,
                  alignSelf: 'center',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {!pickedImage?.uri && (
                  <View style={{ padding: isVisibleKeyboard ? 16 : 40 }}>
                    <Icons.AvatarEditIcon />
                  </View>
                )}

                {(pickingLoading || uploadImage.isPending) && (
                  <View
                    style={{
                      position: 'absolute',
                      zIndex: 10,
                      width: '100%',
                      height: '100%',
                      backgroundColor: 'rgba(0,0,0,0.4)',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <ActivityIndicator size={'large'} color={'white'} />
                  </View>
                )}

                {pickedImage?.uri && (
                  <Image
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                    source={{ uri: pickedImage.uri }}
                  />
                )}
              </View>
            </Pressable>

            {imagePickerError && (
              <Text style={{ color: 'red', textAlign: 'center', marginTop: 8 }}>
                {imagePickerError}
              </Text>
            )}
          </View>

          <Spacing />

          <View>
            <Text
              className={text({ type: 'l20' })}
              style={{ textAlign: 'center', marginBottom: 16, color: 'white' }}
            >
              Username
            </Text>
            <Input
              onChangeText={onUsernameChange}
              value={username}
              placeholder="username"
              customInputClass="text-20"
              placeholderTextColor={colors['white-o-60']}
            />
          </View>

          <View style={{ marginBottom: isVisibleKeyboard ? units.vh * 5 : 80 }} />

          <Button
            title="Continue"
            onPress={onContinue}
            type="borderedSolid"
            extraStyles={{ borderWidth: 5, borderColor: 'white', width: 190 }}
            // disabled={isContinueButtonDisabled}
            isLoading={isLoading}
            customContainer={`self-center mt-4`}
          />

          <View style={{ marginBottom: 40 }} />
          <Spacing />
        </KeyboardAwareScrollView>

        <ErrorModal errorText={errorMessage ? confirmMutationErrorMessage : undefined} />
      </View>
    </AppKeyboardAvoidView></Screen>
  );
};

export default UserAvatarAndUsernameUpdate;
