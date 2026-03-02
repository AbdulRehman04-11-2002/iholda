import { Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { hasNotificationPermission } from '../../utils/permissions';

export const FCM_FALLBACK_TOKEN = '12345678';

const registerDeviceIfNeeded = async (): Promise<void> => {
  if (Platform.OS !== 'ios') return;
  if (messaging().isDeviceRegisteredForRemoteMessages) return;

  await messaging().registerDeviceForRemoteMessages();
};

export const resolveFcmTokenForApi = async (): Promise<string> => {
  const notificationsEnabled = await hasNotificationPermission();
  if (!notificationsEnabled) {
    return FCM_FALLBACK_TOKEN;
  }

  try {
    await registerDeviceIfNeeded();
    const token = await messaging().getToken();
    return token || FCM_FALLBACK_TOKEN;
  } catch (error) {
    console.warn('Failed to resolve FCM token', error);
    return FCM_FALLBACK_TOKEN;
  }
};
