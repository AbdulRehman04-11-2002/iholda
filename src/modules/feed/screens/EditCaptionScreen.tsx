import React, { useState } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Video, { ResizeMode } from 'react-native-video'; // Assuming you use react-native-video for video handling
import Input from '../../../components/Input';
import { getVideoLink, getImageLink } from '../../moments/helpers/imageHelpers';
import Icons from '../../../components/Icons';
import { KeyboardAwareScrollView, KeyboardStickyFooter } from '../../../components/keyboard';
import { CustomReferenceButton } from '../../requestReference/components/CustomReferenceButton';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../services/client/error';
import { useEditPostCaptionMutation } from '../../../services/feed/feed.mutation';
import Screen from '../../../components/Screen';

const EditPostCaptionScreen = ({ route }: any) => {
  const navigation = useNavigation();
  const editPostCaptionMutation = useEditPostCaptionMutation();
  const { postData } = route.params;
  const { media = [], text: initialCaption = '', _id: postId } = postData || {};
  console.log(postData, 'popopop');
  const [caption, setCaption] = useState(initialCaption);
  const mediaUrl = media.length > 0 ? media[0].mediaId : '';
  const mediaType = media.length > 0 ? media[0].mediaType : '';

  const handleSavePress = async () => {
    try {
      const response = await editPostCaptionMutation.mutateAsync({ text: caption, postId });
      console.log('API Response:', response);
      toast.success('Caption updated successfully', {
        description: 'Caption for the selected post was updated successfully',
      });
      navigation.goBack(); // Optionally navigate back after successful update
    } catch (error) {
      console.error('API Error:', error);
      toast.error(getApiErrorMessage(error));
      navigation.goBack();
    }
  };

  return (
    <Screen statusBarStyle="dark-content"><KeyboardAwareScrollView className="flex-1 bg-black">
      <TouchableOpacity className="absolute top-4 left-4 z-50" onPress={() => navigation.goBack()}>
        <Icons.ArrowLeftIcon color={'white'} />
      </TouchableOpacity>
      <View className="relative flex-1">
        {mediaType.includes('video') ? (
          <Video
            source={{ uri: getVideoLink(mediaUrl) }}
            className="w-full h-full"
            resizeMode={ResizeMode.COVER}
            paused={false}
            repeat={true}
          />
        ) : (
          <Image
            source={{ uri: getImageLink(mediaUrl) }}
            className="w-full h-full"
            resizeMode="cover"
          />
        )}
        <KeyboardStickyFooter style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
          <View className="m-3">
            <Input
              value={caption}
              onChangeText={setCaption}
              placeholder="Write your post caption here"
              placeholderTextColor={'white'}
              customInputClass="bg-black rounded-[15px] py-4 px-5"
            />
          </View>
        </KeyboardStickyFooter>
      </View>
      <CustomReferenceButton
        customContainerClass="my-5 bg-white border-0 w-52 self-center"
        title="Save"
        onPress={handleSavePress}
      />
    </KeyboardAwareScrollView></Screen>
  );
};

export default EditPostCaptionScreen;
