import { PermissionsAndroid, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import Geolocation from 'react-native-geolocation-service';
import * as Permissions from 'react-native-permissions';

export type AppPermission =
  | 'notifications'
  | 'location'
  | 'camera'
  | 'microphone'
  | 'cameraAndMicrophone'
  | 'mediaLibraryRead'
  | 'mediaLibraryWrite';

type RNPermission = Parameters<typeof Permissions.check>[0];
type RNPermissionStatus = Awaited<ReturnType<typeof Permissions.check>>;

const isGrantedStatus = (status: RNPermissionStatus): boolean =>
  status === Permissions.RESULTS.GRANTED || status === Permissions.RESULTS.LIMITED;

const getAndroidSdkVersion = (): number => {
  if (typeof Platform.Version === 'number') return Platform.Version;
  const version = Number(Platform.Version);
  return Number.isFinite(version) ? version : 0;
};

const uniquePermissions = (permissions: RNPermission[]): RNPermission[] =>
  Array.from(new Set(permissions.filter(Boolean) as RNPermission[]));

const ensurePermission = async (permission: RNPermission): Promise<boolean> => {
  const status = await Permissions.check(permission);
  if (isGrantedStatus(status)) return true;

  const requestedStatus = await Permissions.request(permission);
  return isGrantedStatus(requestedStatus);
};

const ensurePermissions = async (permissions: RNPermission[]): Promise<boolean> => {
  const unique = uniquePermissions(permissions);
  if (!unique.length) return true;

  const currentStatuses = await Permissions.checkMultiple(unique);
  const missingPermissions = unique.filter(permission => !isGrantedStatus(currentStatuses[permission]));

  if (!missingPermissions.length) return true;

  const requestedStatuses = await Permissions.requestMultiple(missingPermissions);
  return missingPermissions.every(permission => isGrantedStatus(requestedStatuses[permission]));
};

const resolveCameraPermission = (): RNPermission =>
  Platform.OS === 'ios' ? Permissions.PERMISSIONS.IOS.CAMERA : Permissions.PERMISSIONS.ANDROID.CAMERA;

const resolveMicrophonePermission = (): RNPermission =>
  Platform.OS === 'ios'
    ? Permissions.PERMISSIONS.IOS.MICROPHONE
    : Permissions.PERMISSIONS.ANDROID.RECORD_AUDIO;

const resolveMediaLibraryReadPermissions = (): RNPermission[] => {
  if (Platform.OS === 'ios') {
    return [Permissions.PERMISSIONS.IOS.PHOTO_LIBRARY];
  }

  const sdk = getAndroidSdkVersion();
  if (sdk >= 33) {
    return [
      Permissions.PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
      Permissions.PERMISSIONS.ANDROID.READ_MEDIA_VIDEO,
    ];
  }

  return [Permissions.PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE];
};

const resolveMediaLibraryWritePermissions = (): RNPermission[] => {
  if (Platform.OS === 'ios') {
    const iosPermissions = Permissions.PERMISSIONS.IOS as Record<string, RNPermission | undefined>;
    return [iosPermissions.PHOTO_LIBRARY_ADD_ONLY ?? iosPermissions.PHOTO_LIBRARY].filter(
      Boolean
    ) as RNPermission[];
  }

  const sdk = getAndroidSdkVersion();
  if (sdk >= 29) {
    // CameraRoll uses MediaStore on Android 10+, no legacy write permission required.
    return [];
  }

  return [Permissions.PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE];
};

const requestNotificationPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'ios') {
    const authStatus = await messaging().requestPermission();
    return (
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL
    );
  }

  if (Platform.OS === 'android') {
    if (getAndroidSdkVersion() < 33) return true;

    const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    return result === PermissionsAndroid.RESULTS.GRANTED;
  }

  return false;
};

export const hasNotificationPermission = async (): Promise<boolean> => {
  try {
    if (Platform.OS === 'android' && getAndroidSdkVersion() < 33) {
      return true;
    }

    const { status } = await Permissions.checkNotifications();
    return isGrantedStatus(status as RNPermissionStatus);
  } catch (error) {
    console.error('Failed to check notification permission', error);
    return false;
  }
};

export const requestAppPermission = async (permission: AppPermission): Promise<boolean> => {
  try {
    switch (permission) {
      case 'notifications':
        return requestNotificationPermission();
      case 'location':
        if (Platform.OS === 'ios') {
          const result = await Geolocation.requestAuthorization('whenInUse');
          return result === 'granted';
        }
        return (
          (await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION)) ===
          PermissionsAndroid.RESULTS.GRANTED
        );
      case 'camera':
        return ensurePermission(resolveCameraPermission());
      case 'microphone':
        return ensurePermission(resolveMicrophonePermission());
      case 'cameraAndMicrophone':
        return ensurePermissions([resolveCameraPermission(), resolveMicrophonePermission()]);
      case 'mediaLibraryRead':
        return ensurePermissions(resolveMediaLibraryReadPermissions());
      case 'mediaLibraryWrite':
        return ensurePermissions(resolveMediaLibraryWritePermissions());
      default:
        return false;
    }
  } catch (error) {
    console.error(`Failed to request "${permission}" permission`, error);
    return false;
  }
};

export const notificationPermission = async (): Promise<boolean> =>
  requestAppPermission('notifications');

export const locationPermission = async (): Promise<boolean> => requestAppPermission('location');

export const requestMicrophonePermission = async (): Promise<boolean> =>
  requestAppPermission('microphone');

export const requestCameraPermission = async (): Promise<boolean> => requestAppPermission('camera');

export const requestCameraAndMicrophonePermission = async (): Promise<boolean> =>
  requestAppPermission('cameraAndMicrophone');

export const requestMediaLibraryPermission = async (): Promise<boolean> =>
  requestAppPermission('mediaLibraryRead');

export const requestSaveToGalleryPermission = async (): Promise<boolean> =>
  requestAppPermission('mediaLibraryWrite');
