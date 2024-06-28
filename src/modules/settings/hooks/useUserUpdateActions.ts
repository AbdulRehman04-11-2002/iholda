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

export const useUserUpdateActions = () => {
  const userInfo = useSelector(userSelector);
  const userData = userInfo?.user;
  const [cityCountry, setCityCountry] = useState(userData.address);
  const navigation = useNavigation();
  const { token } = useSelector(tokensSelector);
  const [isLoading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const pickImage = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      includeBase64: false,
      quality: 1,
    });

    if (!result.didCancel && result.assets) {
      const imageUri = result.assets[0].uri;
      handleUpdateSetting({ image: imageUri });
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
    const trimmedName = values.name.trim();
    await handleUpdateSetting({ name: trimmedName });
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
    name,
  }: any) => {
    setLoading(true);
    console.log('user linkks: ', userLinks);
    console.log(userData.location, 'oioioio', address);
    const formData = new FormData();
    formData.append('firstName', name ? name : userData.firstName);
    formData.append('lastName', userData.lastName);
    if (userData.bio) formData.append('bio', userData.bio);
    formData.append('address', address ? address : userData.address);
    formData.append('userName', username ? username : userData.userName);
    formData.append('location[type]', 'Point');
    const longitude =
      location?.longitude || location?.coordinates?.[0] || userData.location.coordinates[0];
    const latitude =
      location?.latitude || location?.coordinates?.[1] || userData.location.coordinates[1];
    formData.append('location[coordinates][0]', longitude);
    formData.append('location[coordinates][1]', latitude);
    const maxLinks = Math.max(userData.socialLinks.length, userLinks?.socialLinks?.length || 0);
    for (let i = 0; i < maxLinks; i++) {
      formData.append(
        `socialLinks[${i}][platform]`,
        userLinks?.socialLinks?.[i]?.platform || userData.socialLinks[i]?.platform || ''
      );
      formData.append(
        `socialLinks[${i}][link]`,
        userLinks?.socialLinks?.[i]?.link || userData.socialLinks[i]?.link || ''
      );
    }
    {
      image &&
        formData.append('photo', {
          uri: image,
          name: 'photo.jpg',
          type: 'image/jpeg',
        });
    }
    try {
      const response = await wretch(`${Api.baseUrl}user`)
        .headers({ 'Content-Type': 'multipart/form-data', accessToken: token })
        .put(formData)
        .json();

      console.log('Link update res: ', response?.data.user);
      dispatch(
        setUserInfo({
          ...response?.data.user,
          plasticAgent: response?.data?.plasticAgent,
        })
      );
      Toast.show({
        type: 'success',
        text1: 'Profile Updated Successfully',
      });
    } catch (error) {
      const errorText = JSON.parse(error.message);
      console.log('Err Message: ', errorText);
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
