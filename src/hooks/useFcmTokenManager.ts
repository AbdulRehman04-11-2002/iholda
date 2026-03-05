import { useEffect } from 'react';
import messaging from '@react-native-firebase/messaging';
import { useSelector } from 'react-redux';
import { useAppDispatch } from './useAppDispatch';
import {
  getStoredFcmToken,
  resolveFcmToken,
  syncFcmTokenWithServer,
} from '../services/client/fcmToken';
import { tokensSelector } from '../store/auth/userSelectors';
import { setFcmToken } from '../store/auth/userSlice';

export const useFcmTokenManager = (): void => {
  const dispatch = useAppDispatch();
  const { token: accessToken } = useSelector(tokensSelector);

  useEffect(() => {
    let isMounted = true;

    const bootstrapToken = async () => {
      const token = await resolveFcmToken({ requestPermission: true });

      if (!isMounted) return;
      dispatch(setFcmToken(token ?? ''));
    };

    void bootstrapToken();

    const unsubscribe = messaging().onTokenRefresh(nextToken => {
      dispatch(setFcmToken(nextToken));
      void syncFcmTokenWithServer(nextToken);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [dispatch]);

  useEffect(() => {
    if (!accessToken) return;

    void syncFcmTokenWithServer().then(token => {
      dispatch(setFcmToken(token ?? getStoredFcmToken() ?? ''));
    });
  }, [accessToken, dispatch]);
};
