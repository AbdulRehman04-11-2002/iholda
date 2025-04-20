import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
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
import { useMutation } from 'react-query';
import Api from '../../../services/Api';
import { setUserImageAndUsername } from '../../../store/auth/userSlice';
import colors from '../../../theme/colors';
import { text } from '../../../theme/text';
import { units } from '../../../utils/helpers';

import { AuthStackParamList } from '../AuthStackNavigator';
import { useAnimatedComponentStyle } from '../hooks/useAnimatedComponentStyle';
import Header from '../../../components/Header/Header';

const UserAvatarAndUsernameUpdate = () => {
  const dispatch = useAppDispatch();
  const [username, setUsername] = useState('');
  const [imagePickerError, setImagePickerError] = useState<string | null>(null);
  const { navigate } = useAppNavigation<NavigationProp<AuthStackParamList>>();
  const { pickImage, pickedImage, pickingLoading } = usePickImage();
  const uploadImage = useMutation(Api.uploadImage, {});
 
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
  
  const { error, isLoading, mutate } = useMutation(Api.updateUsername, {
    onSuccess: (res: any) => {
      const cleanedUsername = username.replace('@', '');
      console.log(cleanedUsername)
      console.log('🚀 ~ onContinue ~ res:', res);
      if (res?.status) {
        dispatch(
          setUserImageAndUsername({
            username: cleanedUsername,
            image: pickedImage?.uri,
          })
        );

        navigate('CreateUnlockPin');
      }
    },
    onError: (error: any) => {
      // Error handling
      const cleanedUsername = username.replace('@', '');
      console.log(cleanedUsername, 'username')
      console.log('Error updating username:', error);
    }
  });

  const onContinue = async () => {
    const cleanedUsername = username.replace('@', '');
    mutate({ username: cleanedUsername });
  };

  const handlePickImage = async () => {
    try {
      setImagePickerError(null);
      await pickImage();
    } catch (error) {
      console.log('Image picker error:', error);
      setImagePickerError('Failed to pick image. Please try again.');
    }
  };

  const errorMessage = (error as { message: string })?.message?.message || (error as { message: string })?.message;
  const confirmMutationErrorMessage =
    errorMessage === '"username" length must be at least 5 characters long' 
      ? '"username" length must be at least 5 characters long' 
      : errorMessage;
  
  const isContinueButtonDisabled = !username || /\s/.test(username) || !pickedImage?.base64;
  
  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <View style={{ flex: 1, backgroundColor: colors.blue, paddingHorizontal: 28 }}>
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          <View style={{ marginBottom: 40 }}>
            <Header showBackIcon backIconColor="white" />
          </View>
          
          <View style={{ width: '100%' }}>
            <Text style={[{ textAlign: 'center', marginBottom: 24, color: 'white' }, text({ type: 'b20' })]}>
              Profile picture
            </Text>
            
            <Pressable
              onPress={handlePickImage}
              style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}>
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
                }}>
                {!pickedImage?.base64 && (
                  <View style={{ padding: isVisibleKeyboard ? 16 : 40 }}>
                    <Icons.AvatarEditIcon  />
                  </View>
                )}
                
                {pickingLoading && (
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
                
                {pickedImage?.base64 && (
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
            <Text style={[{ textAlign: 'center', marginBottom: 16, color: 'white' }, text({ type: 'l20' })]}>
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
            disabled={isContinueButtonDisabled}
            isLoading={isLoading || uploadImage.isLoading}
            customContainer={`self-center mt-4 ${isContinueButtonDisabled ? 'opacity-50' : ''}`}
          />
          
          <View style={{ marginBottom: 40 }} />
          <Spacing />
        </ScrollView>
        
        <ErrorModal errorText={errorMessage ? confirmMutationErrorMessage : undefined} />
      </View>
    </KeyboardAvoidingView>
  );
};

export default UserAvatarAndUsernameUpdate;