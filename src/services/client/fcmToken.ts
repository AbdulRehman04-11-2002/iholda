import { Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { storage } from '../../storage/storage';
import { getAccessToken } from './authToken';
import { authApi } from '../auth/auth.api';
import { hasNotificationPermission, notificationPermission } from '../../utils/permissions';

const FCM_TOKEN_STORAGE_KEY = 'fcmToken';
export const FCM_FALLBACK_TOKEN = '12345678';

const registerDeviceIfNeeded = async (): Promise<void> => {
  if (Platform.OS !== 'ios') return;
  if (messaging().isDeviceRegisteredForRemoteMessages) return;

  await messaging().registerDeviceForRemoteMessages();
};

const setStoredFcmToken = (token: string | null): void => {
  if (token) {
    storage.set(FCM_TOKEN_STORAGE_KEY, token);
    return;
  }

  storage.remove(FCM_TOKEN_STORAGE_KEY);
};

export const getStoredFcmToken = (): string | null => storage.getString(FCM_TOKEN_STORAGE_KEY) ?? null;

const ensureNotificationPermission = async (requestPermission: boolean): Promise<boolean> => {
  const notificationsEnabled = await hasNotificationPermission();
  if (notificationsEnabled) return true;
  if (!requestPermission) return false;

  return notificationPermission();
};

export const resolveFcmToken = async ({
  requestPermission = false,
}: {
  requestPermission?: boolean;
} = {}): Promise<string | null> => {
  const notificationsEnabled = await ensureNotificationPermission(requestPermission);
  if (!notificationsEnabled) {
    setStoredFcmToken(null);
    return null;
  }

  try {
    await registerDeviceIfNeeded();
    const token = await messaging().getToken();

    if (!token) {
      setStoredFcmToken(null);
      return null;
    }

    setStoredFcmToken(token);
    return token;
  } catch (error) {
    console.warn('Failed to resolve FCM token', error);
    return null;
  }
};

export const resolveFcmTokenForApi = async (): Promise<string | undefined> =>
  (await resolveFcmToken()) ?? FCM_FALLBACK_TOKEN;

export const syncFcmTokenWithServer = async (token?: string | null): Promise<string | null> => {
  const accessToken = getAccessToken();
  const resolvedToken = token ?? getStoredFcmToken() ?? (await resolveFcmToken());

  if (!accessToken || !resolvedToken) {
    return resolvedToken ?? null;
  }

  try {
    await authApi.updateCurrentUser({ fcmToken: resolvedToken });
  } catch (error) {
    console.warn('Failed to sync FCM token', error);
  }

  return resolvedToken;
};
