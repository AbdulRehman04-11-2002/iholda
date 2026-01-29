import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Video, { ResizeMode } from 'react-native-video'; // Assuming you use react-native-video for video handling
import Input from '../../../components/Input';
import { getVideoLink, getImageLink } from '../../moments/helpers/imageHelpers';
import Icons from '../../../components/Icons';
import { CustomReferenceButton } from '../../requestReference/components/CustomReferenceButton';
import Toast from 'react-native-toast-message';
import { feedApi } from '../../../api/feed/feed.api';

const EditPostCaptionScreen = ({ route }) => {
  const navigation = useNavigation();
  const { postData } = route.params;
  const { media = [], text: initialCaption = '', _id: postId } = postData || {};
  console.log(postData, 'popopop');
  const [caption, setCaption] = useState(initialCaption);
  const mediaUrl = media.length > 0 ? media[0].mediaId : '';
  const mediaType = media.length > 0 ? media[0].mediaType : '';

  const handleSavePress = async () => {
    try {
      const response = await feedApi.editPostCaption({ text: caption, postId });
      console.log('API Response:', response);
      Toast.show({
        type: 'success',
        text1: 'Caption updated successfully',
        text2: 'Caption for the selected post was updated successfully',
      });
      navigation.goBack(); // Optionally navigate back after successful update
    } catch (error) {
      console.error('API Error:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to Update Caption',
        text2: `Details: ${error?.message || 'Unknown error'}`,
      });
      navigation.goBack();
    }
  };

  return (
    <ScrollView className="flex-1 bg-black" contentContainerStyle={{ flexGrow: 1 }}>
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
        <Input
          value={caption}
          onChangeText={setCaption}
          placeholder="Write your post caption here"
          placeholderTextColor={'white'}
          customInputClass="absolute bottom-0 left-0 right-0 m-3 bg-black rounded-[15px] py-4 px-5"
        />
      </View>
      <CustomReferenceButton
        customContainerClass="my-5 bg-white border-0 w-52 self-center"
        title="Save"
        onPress={handleSavePress}
      />
    </ScrollView>
  );
};

export default EditPostCaptionScreen;
