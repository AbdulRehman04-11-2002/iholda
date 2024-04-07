import { useSelector, useDispatch } from 'react-redux';
import Api from '../../../services/Api';
import { clearUser, selectUser, setUser } from '../../../store/userDataSlice';
import { useEffect, useState } from 'react';
import { CommonActions, useNavigation, useRoute } from '@react-navigation/native';
import wretch from 'wretch';
import { setInvitees } from '../../../store/settings/inviteeSlice';
import Toast from 'react-native-toast-message';
import { setUserInfo } from '../../../store/auth/userSlice';
import { userSelector } from '../../../store/auth/userSelectors';
import Geolocation from 'react-native-geolocation-service';
import { launchImageLibrary } from 'react-native-image-picker';
import Clipboard from '@react-native-clipboard/clipboard';
import { storage } from '../../../../App';
import { GOOGLE_API_KEY } from '../../../utils/constants';
import { PermissionsAndroid, Platform } from 'react-native';

export const useSettingActions = () => {
  const userInfo: any = useSelector(userSelector);
  const userData = userInfo?.user;
  const route = useRoute();
  const [cityCountry, setCityCountry] = useState<any>(userData.address);
  const navigation = useNavigation();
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

  const handleBioChange = value => {
    const updatedUserData = {
      ...userData,
      bio: value,
    };
    dispatch(setUserInfo(updatedUserData));
  };

  const handleSubmit = async (values: any) => {
    const { oldPassword, newPassword, confirmPassword } = values;
    try {
      const result = await Api.changePassword({
        oldPassword: parseInt(oldPassword),
        newPassword: parseInt(newPassword),
        confirmPassword: parseInt(confirmPassword),
      });
      console.log('🚀 ~ handleSubmit ~ result:', result);
      if (result.message === 'Password updated successfully') {
        Toast.show({
          type: 'success',
          text1: 'Password changed successfully',
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: 'Unexpected error occurred',
        });
      }
    } catch (err) {
      console.log('🚀 ~ handleSubmit ~ err:', err);
      const error = JSON.parse(err.message);
      if (error.message === 'Old password is incorrect') {
        Toast.show({
          type: 'error',
          text1: 'Current Pin is incorrect',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: error.message?.includes('contains an invalid value')
            ? 'Password is too basic'
            : 'Unexpected error occurred',
        });
      }
    }
  };
  const requestLocationPermission = async () => {
    if (Platform.OS === 'ios') {
      Geolocation.requestAuthorization('whenInUse');
      return true;
    }
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to your location.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }

    return false;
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
    console.log(latitude, longitude, ';klklklkl');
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

        console.log(`${city}, ${country}`, 'popopopo');
        setCityCountry(`${city}, ${country}`);

        const updatedUserData = {
          ...userData,
          address: `${city}, ${country}`,
        };
        dispatch(setUserInfo(updatedUserData));

        handleUpdateSetting({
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

  const handleReferralCopy = () => {
    Clipboard.setString(userData.referralCode);
    Toast.show({
      type: 'success',
      text1: 'Referral Code Successfully Copied',
    });
  };

  const handleDeleteAccount = async () => {
    const result = await Api.deleteAccount();
    console.log(result);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Auth' }],
      })
    );
  };

  const handleNamePress = async values => {
    const trimmedName = values.name.trim();
    const updatedUserData = {
      ...userData,
      firstName: trimmedName,
    };
    console.log(updatedUserData);
    await dispatch(setUserInfo(updatedUserData));
    if (userData.firstName === trimmedName) {
      handleUpdateSetting();
    }
    navigation.goBack();
  };

  const handleUpdateSetting = async ({ userLinks, image, username, location, address }: any) => {
    // const userLinks = socialLinks;
    console.log('user linkks: ', userLinks);
    console.log(userData.location, 'oioioio', address);
    const formData = new FormData();
    formData.append('firstName', userData.firstName);
    formData.append('lastName', userData.lastName);
    if (userData.bio) formData.append('bio', userData.bio);
    formData.append('address', address ? address : userData.address);
    formData.append('userName', username ? username : userData.userName);
    formData.append('location[type]', 'Point');
    formData.append(
      'location[coordinates][0]',
      location
        ? location.longitude
          ? location.longitude
          : location.coordinates[0]
        : userData.location.coordinates[0]
    );

    formData.append(
      'location[coordinates][1]',
      location
        ? location.latitude
          ? location.latitude
          : location.coordinates[1]
        : userData.location.coordinates[1]
    );
    formData.append(
      'socialLinks[0][platform]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[0]
        ? userLinks.socialLinks[0].platform
        : userData.socialLinks[0].platform
    );
    formData.append(
      'socialLinks[0][link]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[0]
        ? userLinks.socialLinks[0].link
        : userData.socialLinks[0].link
    );
    formData.append(
      'socialLinks[1][platform]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[1]
        ? userLinks.socialLinks[1].platform
        : userData.socialLinks[1].platform
    );
    formData.append(
      'socialLinks[1][link]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[1]
        ? userLinks.socialLinks[1].link
        : userData.socialLinks[1].link
    );
    formData.append(
      'socialLinks[2][platform]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[2]
        ? userLinks.socialLinks[2].platform
        : userData.socialLinks[2].platform
    );
    formData.append(
      'socialLinks[2][link]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[2]
        ? userLinks.socialLinks[2].link
        : userData.socialLinks[2].link
    );
    formData.append(
      'socialLinks[3][platform]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[3]
        ? userLinks.socialLinks[3].platform
        : userData.socialLinks[3].platform
    );
    formData.append(
      'socialLinks[3][link]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[3]
        ? userLinks.socialLinks[3].link
        : userData.socialLinks[3].link
    );
    formData.append(
      'socialLinks[4][platform]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[4]
        ? userLinks.socialLinks[4].platform
        : userData.socialLinks[4].platform
    );
    formData.append(
      'socialLinks[4][link]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[4]
        ? userLinks.socialLinks[4].link
        : userData.socialLinks[4].link
    );
    formData.append(
      'socialLinks[5][platform]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[5]
        ? userLinks.socialLinks[5].platform
        : userData.socialLinks[5].platform
    );
    formData.append(
      'socialLinks[5][link]',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[5]
        ? userLinks.socialLinks[5].link
        : userData.socialLinks[5].link
    );
    console.log(
      'Instagram: ',
      userLinks && userLinks.socialLinks && userLinks.socialLinks[5]
        ? userLinks.socialLinks[5].link
        : userData.socialLinks[5].link
    );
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
        .headers({ 'Content-Type': 'multipart/form-data' })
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
    }
  };

  const handleUsernamePress = async values => {
    const trimmedUsername = values.username.trim();
    const updatedUserData = {
      ...userData,
      userName: trimmedUsername,
    };
    await dispatch(setUserInfo(updatedUserData));
    handleUpdateSetting({ username: trimmedUsername });
  };

  const handleAddPaymentAccount = async values => {
    const paymentAccountData = {
      number: values.number,
      default: 'mtn',
      confirmNumber: values.confirmNumber,
    };

    const allPaymentAccounts = [...userData.linkedPaymentAccounts, paymentAccountData];

    try {
      const result = await Api.setPaymentAccount({
        number: values.number,
        default: 'mtn',
        confirmNumber: values.confirmNumber,
        previousAccounts: userData.linkedPaymentAccounts,
      });

      if (result.message === 'payment account added') {
        dispatch(setUserInfo({ ...userData, linkedPaymentAccounts: allPaymentAccounts }));
        Toast.show({
          type: 'success',
          text1: 'Payment Account Added',
        });
        navigation.goBack();
      }
    } catch (error) {
      console.error('API Error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error Adding Payment Account',
      });
      navigation.goBack();
    }
  };

  const handleGetInvitees = async () => {
    try {
      const response = await wretch(`${Api.baseUrl}user/invitees`)
        .get()
        .json(result => {
          console.log(result.data.invitationData, 'klililhdsl');
          return result;
        });
      const invitedInvitees = response.data.invitationData.filter(
        invitee => invitee.status === 'accepted'
      );
      const pendingInvitees = response.data.invitationData.filter(
        invitee => invitee.status === 'pending'
      );
      dispatch(setInvitees({ invitedInvitees, pendingInvitees }));
      console.log('Invitees:', response);
    } catch (error) {
      console.error('API Error:', error);
    }
  };

  const logout = async () => {
    setLoading(true);
    const requestBody = {
      fcmToken: userInfo.fcmToken,
    };
    try {
      const response = await wretch(`${Api.baseUrl}auth/logout`).post(requestBody).json();
      dispatch(clearUser());
      dispatch(setInvitees({}));
      console.log(requestBody, 'logout');
      storage.delete('tokensAndQueryId');
      setLoading(false);
      navigation.reset({
        index: 0,
        routes: [{ name: 'Auth' }],
      });
      return true;
    } catch (error) {
      setLoading(false);
      console.error('An error occurred during logout:', error);
      return false;
    }
  };

  return {
    pickImage,
    handleBioChange,
    handleSubmit,
    handleReferralCopy,
    handleLocationPress,
    cityCountry,
    handleUpdateSetting,
    getCityCountry,
    handleDeleteAccount,
    handleNamePress,
    handleUsernamePress,
    handleAddPaymentAccount,
    handleGetInvitees,
    isLoading,
    logout,
  };
};
