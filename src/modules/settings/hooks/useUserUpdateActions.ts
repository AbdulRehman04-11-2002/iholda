import { useSelector, useDispatch } from 'react-redux';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import wretch from 'wretch';
import Api from '../../../services/Api';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import { launchImageLibrary } from 'react-native-image-picker';
import Geolocation from 'react-native-geolocation-service';
import { GOOGLE_API_KEY } from '../../../utils/constants';
import { locationPermission } from '../../../utils/permissions';
import { setUserInfo } from '../../../store/auth/userSlice';
import {  setUser } from '../../../store/userDataSlice';
import { useMutation } from '@tanstack/react-query';

export const useUserUpdateActions = () => {
  const userInfo = useSelector(userSelector);
  const userData = userInfo.user;
  const [cityCountry, setCityCountry] = useState(userData.address);
  const navigation = useNavigation();
  const { token } = useSelector(tokensSelector);
  const [isLoading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const uploadImage = useMutation({
    mutationFn: async (imageUri: string) => {
      if (!imageUri) {
        throw new Error('No image selected');
      }
      
      // Use the Api service to upload the image
      return await Api.uploadImage({
        uri: imageUri,
      });
    },
    onSuccess: (cloudinaryUrl) => {
      console.log('Image uploaded successfully:', cloudinaryUrl);
      handleUpdateSetting({ image: cloudinaryUrl });
    },
    onError: (error) => {
      console.error('Error uploading image:', error);
     
    }
  });
  
  // Enhanced pick image function
  const pickImage = async () => {
    try {
      
      
      const result = await launchImageLibrary({
        mediaType: 'photo',
        includeBase64: false,
        quality: 1,
      });
  
      if (!result.didCancel && result.assets) {
        const imageUri = result.assets[0].uri;
        console.log(imageUri, 'imageUri');
        
        // Upload the image instead of directly passing the URI
        await uploadImage.mutateAsync(imageUri);
      } else {
     
      }
    } catch (error) {
      console.error('Error picking image:', error);
      
    
    }
  };

  const requestLocationPermission = async () => {
    try {
      const granted = await locationPermission();
      return granted;
    } catch (err) {
      console.warn(err);
      return false;
    }
    return false;
  };

  const handleNamePress = async values => {
    
    const trimmedName = values.firstName.trim();
    console.log("Values passed to handleNamePress:", values);
    console.log("Trimmed firstName:", trimmedName); 
    await handleUpdateSetting({ firstName: trimmedName });
    navigation.goBack();
  };

  const handleUsernamePress = async values => {
    const trimmedUsername = values.username.trim();
    await handleUpdateSetting({ username: trimmedUsername });
    navigation.goBack();
  };

  const handleLocationPress = async () => {
    await requestLocationPermission();
    Geolocation.getCurrentPosition(
      position => {
        getCityCountry(position.coords.latitude, position.coords.longitude);
      },
      error => {
        console.error(error);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const getCityCountry = async (latitude, longitude) => {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API_KEY}`;
    try {
      const response = await fetch(url);
      const json = await response.json();

      if (json.status === 'OK' && json.results[0]) {
        const addressComponents = json.results[0].address_components;
        let city = '',
          country = '';
        addressComponents.forEach(component => {
          if (component.types.includes('locality')) {
            city = component.long_name;
          } else if (component.types.includes('country')) {
            country = component.long_name;
          }
        });
        setCityCountry(`${city}, ${country}`);

        await handleUpdateSetting({
          location: { latitude, longitude },
          address: `${city}, ${country}`,
        });
      } else {
        console.error('Google Geocoding API error: ', json.error_message);
      }
    } catch (error) {
      console.error('Error during reverse geocoding:', error);
    }
  };

  const handleUpdateSetting = async ({
    userLinks,
    image,
    username,
    location,
    address,
    firstName,
  }: any) => {
    console.log(username, 'username');
    setLoading(true);
    console.log(userLinks, 'userLinks');  
    // Create JSON data object instead of FormData
    const requestData = {
      firstName: firstName ? firstName : userData.firstName,
      lastName: userData.lastName,
      bio: userData.bio || undefined, // Only include if it exists
      address: address ? address : userData.address,
      userName: username ? username : userData.userName,
      photo: image ? image : userData.photo ? userData?.photo : '',
      location: {
        type: "Point",
        coordinates: [
          location?.longitude || location?.coordinates?.[0] || userData.location.coordinates[0],
          location?.latitude || location?.coordinates?.[1] || userData.location.coordinates[1]
        ]
      },
      socialLinks: []
    };
    
    // Handle social links
    const maxLinks = Math.max(userData.socialLinks.length, userLinks?.socialLinks?.length || 0);
for (let i = 0; i < maxLinks; i++) {
  // Check if this index exists in userLinks
  if (userLinks?.socialLinks?.[i] !== undefined) {
    // Use userLinks values regardless of whether they're empty
    requestData.socialLinks.push({
      platform: userLinks.socialLinks[i].platform || '',
      link: userLinks.socialLinks[i].link || ''
    });
  } else {
    // Fall back to userData only if the index doesn't exist in userLinks
    requestData.socialLinks.push({
      platform: userData.socialLinks[i]?.platform || '',
      link: userData.socialLinks[i]?.link || ''
    });
  }
}
    console.log(requestData.socialLinks, 'maxLinks')
    // Log the complete JSON request for debugging
    console.log('Complete JSON request:', JSON.stringify(requestData, null, 2));
    
    try {
      // For image uploads, you'd need to handle separately or use a different approach
      // as images can't be directly included in JSON
      // This example focuses on sending the text data as JSON
      const response = await wretch(`${Api.baseUrl}user`)
        .headers({ 
          'Content-Type': 'application/json', 
          accessToken: token 
        })
        .put(JSON.stringify(requestData))
        .json();
  
      console.log('Update response:', response?.data);
      dispatch(
        setUserInfo({
          ...response?.data,
        })
      );
      dispatch(
        setUser({
          ...response?.data,
        })
      );
      Toast.show({
        type: 'success',
        text1: 'Profile Updated Successfully',
      });
    } catch (error) {
      console.log('Original error:', error);
      let errorText;
      try {
        errorText = JSON.parse(error.message);
      } catch (parseError) {
        console.log('Error parsing error message:', error.message);
        errorText = { message: error.message };
      }
      console.log('Error details:', errorText);
      
      // Rest of your error handling code
      if (errorText.message === 'Username already exist') {
        Toast.show({
          type: 'error',
          text1: 'Username Already Exists',
          text2: 'This username already exists. Please try again',
        });
      } else if (
        errorText.message === '"bio" length must be less than or equal to 30 characters long'
      ) {
        Toast.show({
          type: 'error',
          text1: 'Bio length not correct',
          text2: 'Bio length must be less than 30 characters long',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Unexpected error occurred',
          text2: errorText.message
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBioChange = value => {
    const updatedUserData = {
      ...userData,
      bio: value,
    };
    dispatch(setUserInfo(updatedUserData));
  };

  return {
    pickImage,
    handleLocationPress,
    getCityCountry,
    handleUpdateSetting,
    handleNamePress,
    handleUsernamePress,
    handleBioChange,
    cityCountry,
    isLoading,
  };
};
