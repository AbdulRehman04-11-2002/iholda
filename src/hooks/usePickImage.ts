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
    setPickingLoading(true);
    
    try {
      const options: ImageLibraryOptions = {
        mediaType: type,
        includeBase64: true,
        quality: 0.8, // Reduced quality for better performance
        selectionLimit: 1, // Ensure only one image is selected
      };

      // Use Promise-based approach instead of callback
      return new Promise((resolve, reject) => {
        launchImageLibrary(options, (response: ImagePickerResponse) => {
          if (response.didCancel) {
            console.log('User cancelled image picker');
            setPickingLoading(false);
            resolve(null);
          } else if (response.errorCode) {
            console.log('ImagePicker Error: ', response.errorMessage);
            setPickingLoading(false);
            reject(new Error(response.errorMessage));
          } else if (response?.assets && response.assets.length > 0) {
            const source = response.assets[0];
            console.log(source, 'source')
            // Make sure source.uri exists before trying to get format
            if (source.uri) {
              const imageFormat = getImageFormatFromUrl(source.uri);
              
              // Make sure base64 exists before setting it
              
                const imageData = {
                  base64: `data:image/${imageFormat};base64,${source.base64}`,
                  uri: source.uri,
                  format: imageFormat,
                  type: source.type,
                };
                
                setPickedImage(imageData);
                setPickingLoading(false);
                resolve(imageData);
               
            } else {
              console.log('No URI returned from image picker');
              setPickingLoading(false);
              reject(new Error('No URI returned from image picker'));
            }
          } else {
            console.log('No assets returned from image picker');
            setPickingLoading(false);
            reject(new Error('No assets returned from image picker'));
          }
        });
      });
    } catch (error) {
      console.log('🚀 ~ pickImage ~ error:', error);
      setPickingLoading(false);
      throw error; // Re-throw to allow caller to handle
    }
  };

  const captureImageFromCamera = async () => {
    setPickingLoading(true);
    
    try {
      const options = {
        mediaType: 'photo' as MediaType,
        includeBase64: true,
        quality: 0.8,
      };
  
      return new Promise((resolve, reject) => {
        launchCamera(options, (response: ImagePickerResponse) => {
          if (response.didCancel) {
            console.log('User cancelled camera');
            setPickingLoading(false);
            resolve(null);
          } else if (response.errorCode) {
            console.log('Camera Error: ', response.errorMessage);
            setPickingLoading(false);
            reject(new Error(response.errorMessage));
          } else if (response?.assets && response.assets.length > 0) {
            const source = response.assets[0];
            
            if (source.uri && source.base64) {
              const imageFormat = getImageFormatFromUrl(source.uri);
              
              const imageData = {
                base64: `data:image/${imageFormat};base64,${source.base64}`,
                uri: source.uri,
                format: imageFormat,
                type: source.type,
              };
              
              setPickedImage(imageData);
              setPickingLoading(false);
              resolve(imageData);
            } else {
              console.log('Missing URI or base64 from camera');
              setPickingLoading(false);
              reject(new Error('Missing URI or base64 from camera'));
            }
          } else {
            console.log('No assets returned from camera');
            setPickingLoading(false);
            reject(new Error('No assets returned from camera'));
          }
        });
      });
    } catch (error) {
      console.log('🚀 ~ captureImageFromCamera ~ error:', error);
      setPickingLoading(false);
      throw error;
    }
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