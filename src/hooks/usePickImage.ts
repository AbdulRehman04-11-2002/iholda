import { useState } from 'react';
import {
  ImageLibraryOptions,
  ImagePickerResponse,
  MediaType,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';
import { getImageFormatFromUrl } from '../utils/helpers';

const usePickImage = () => {
  const [pickedImage, setPickedImage] = useState<{
    base64: string;
    uri: string;
    format: string;
    type?: string;
  }>();
  const [pickingLoading, setPickingLoading] = useState(false);

  const pickImage = async (type: MediaType = 'photo') => {
    try {
      const options: ImageLibraryOptions = {
        mediaType: type,
        includeBase64: true,
        quality: 1,
      };
      setTimeout(() => {
        setPickingLoading(true);
      }, 100);
      launchImageLibrary(options, (response: ImagePickerResponse) => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.log('ImagePicker Error: ', response.errorMessage);
        } else if (response?.assets) {
          const source = response?.assets[0];
          const imageFormat = getImageFormatFromUrl(source.uri);

          setPickedImage({
            base64: `data:image/${imageFormat};base64,${source.base64}`,
            uri: source.uri ?? '',
            format: imageFormat,
            type: source.type,
          });
        }
        setPickingLoading(false);
      });
    } catch (error) {
      console.log('🚀 ~ pickImage ~ error:', error);
      setPickingLoading(false);
    }
  };
  const captureImageFromCamera = () => {
    const options = {
      mediaType: 'photo',
      includeBase64: true, // Include base64 for easy processing
    };
  
    launchCamera(options, (response: ImagePickerResponse) => {
      if (response.didCancel) {
        console.log('User cancelled camera');
      } else if (response.errorCode) {
        console.log('Camera Error: ', response.errorMessage);
      } else if (response?.assets) {
        const source = response.assets[0];
        const imageFormat = getImageFormatFromUrl(source.uri);
  
        setPickedImage({
          base64: `data:image/${imageFormat};base64,${source.base64}`,
          uri: source.uri ?? '',
          format: imageFormat,
          type: source.type,
        });
      }
    });
  };
  

  return {
    pickImage,
    pickedImage,
    pickingLoading,
    setPickedImage,
    captureImageFromCamera
   };
};

export default usePickImage;
