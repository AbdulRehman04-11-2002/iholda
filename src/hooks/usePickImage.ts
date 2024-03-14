import {useState} from 'react';
import {
  ImagePickerResponse,
  launchImageLibrary,
} from 'react-native-image-picker';
import {getImageFormatFromUrl} from '../utils/helpers';

const usePickImage = () => {
  const [pickedImage, setPickedImage] = useState(null);
  const [pickingLoading, setPickingLoading] = useState(false);

  const pickImage = async (type = 'photo') => {
    setPickingLoading(true);

    const options = {
      mediaType: type,
      includeBase64: true,
      quality: 1,
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
      } else {
        const source = response.assets[0];
        const imageFormat = getImageFormatFromUrl(source.uri);

        setPickedImage({
          base64: `data:image/${imageFormat};base64,${source.base64}`,
          uri: source.uri,
          format: imageFormat,
          type: source.type,
        });
      }
      setPickingLoading(false);
    });
  };

  return {
    pickImage,
    pickedImage,
    pickingLoading,
  };
};

export default usePickImage;
