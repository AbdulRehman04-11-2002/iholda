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

export const notificationPermission = () => {
  if (Platform.OS === 'ios') {
    requestUserPermission();
  } else if (Platform.OS === 'android') {
    PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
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
