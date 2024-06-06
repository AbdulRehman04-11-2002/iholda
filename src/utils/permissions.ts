import { PermissionsAndroid, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import Geolocation from 'react-native-geolocation-service';
import * as Permissions from 'react-native-permissions';

async function requestUserPermission() {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log('Authorization status:', authStatus);
  }
}

const checkAndroidPermission = async () => {
  try {
    const permission = PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS;
    const result = await PermissionsAndroid.request(permission);
    return result === PermissionsAndroid.RESULTS.GRANTED;
  } catch (error) {
    console.error('Failed to request notification permission', error);
    return false;
  }
};

export const notificationPermission = async () => {
  if (Platform.OS === 'ios') {
    await requestUserPermission();
  } else if (Platform.OS === 'android') {
    const granted = await checkAndroidPermission();
    if (granted) {
      console.log('Notification permission granted');
    } else {
      console.log('Notification permission denied');
    }
  }
};

export const locationPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'ios') {
    const res = await Geolocation.requestAuthorization('whenInUse');
    return res === 'granted';
  } else {
    const res = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
    );
    return res === 'granted';
  }
};

export const requestMicrophonePermission = async (): Promise<boolean> => {
  if (Platform.OS === 'android') {
    const permissionStatus = await Permissions.check(Permissions.PERMISSIONS.ANDROID.RECORD_AUDIO);
    if (permissionStatus !== 'granted') {
      const newPermissionStatus = await Permissions.request(
        Permissions.PERMISSIONS.ANDROID.RECORD_AUDIO
      );
      return newPermissionStatus === 'granted';
    } else {
      return true;
    }
  } else if (Platform.OS === 'ios') {
    const permissionStatus = await Permissions.check(Permissions.PERMISSIONS.IOS.MICROPHONE);
    if (permissionStatus !== 'granted') {
      const newPermissionStatus = await Permissions.request(Permissions.PERMISSIONS.IOS.MICROPHONE);
      return newPermissionStatus === 'granted';
    } else {
      return true;
    }
  } else {
    return false; // For other platforms, return false (Microphone permission not supported)
  }
};
