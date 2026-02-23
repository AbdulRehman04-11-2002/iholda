import React, { useEffect, useRef, useState } from 'react';
import { useAppDispatch } from './useAppDispatch';
import { setUser } from '../store/userDataSlice';
import { setTokensAndQueryId } from '../store/auth/userSlice';
import { setUserInfo } from '../store/auth/userSlice';
import { fetchUsdRate } from '../store/currency/currencySlice';
import { storage } from '../storage/storage';
import RNBootSplash from 'react-native-bootsplash';
import { useSelector } from 'react-redux';
import { tokensSelector } from '../store/auth/userSelectors';
import { useCurrentUserProfileQuery } from '../services/auth/auth.query';
import { authApi } from '../services/auth/auth.api';
import { normalizeCurrencyCode } from '../utils/currency';

export const userAppInit = () => {
  const dispatch = useAppDispatch();
  const tokens = useSelector(tokensSelector);
  const [bootstrapped, setBootstrapped] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'FAILED' | 'SUCCESS'>('IDLE');
  const hasTrackedSessionRef = useRef(false);
  const [restoredFromStorage, setRestoredFromStorage] = useState(false);

  const { data, isSuccess, isError, isFetching } = useCurrentUserProfileQuery({
    enabled: bootstrapped && !!tokens.token,
    refetchOnMount: false,
  });

  const getTokensAndQueryId = async (key: string) => {
    if (!key) {
      return;
    }

    const result = storage.getString(key);

    if (result) {
      const { accessToken, refreshToken } = JSON.parse(result);
      console.log(accessToken, 'popopo');
      dispatch(setTokensAndQueryId({ accessToken, refreshToken }));
      return { accessToken, refreshToken };
    }
    return;
  };

  useEffect(() => {
    (async () => {
      setStatus('LOADING');
      const result = await getTokensAndQueryId('tokensAndQueryId');
      setRestoredFromStorage(!!result?.accessToken);
      setBootstrapped(true);
      if (!result) {
        setStatus('FAILED');
      }
    })();
  }, []);

  useEffect(() => {
    if (!bootstrapped) return;
    if (status === 'SUCCESS' || status === 'FAILED') return;
    if (!tokens.token) return;
    if (isFetching) {
      setStatus('LOADING');
      return;
    }
    if (isSuccess) {
      setStatus('SUCCESS');
      return;
    }
    if (isError) {
      setStatus('FAILED');
    }
  }, [bootstrapped, tokens.token, isFetching, isSuccess, isError]);

  useEffect(() => {
    if (status === 'SUCCESS' || status === 'FAILED') {
      RNBootSplash.hide({ fade: true });
    }
  }, [status]);

  useEffect(() => {
    if (data) {
      dispatch(setUserInfo({ ...data.data.user }));
      dispatch(setUser({ ...data.data.user }));
      dispatch(
        fetchUsdRate({
          toCurrency: normalizeCurrencyCode(data?.data?.user?.shopSettings?.currency || 'USD'),
          force: true,
        })
      );
    }
  }, [data, dispatch]);

  useEffect(() => {
    if (
      !bootstrapped ||
      !restoredFromStorage ||
      !tokens.token ||
      !isSuccess ||
      hasTrackedSessionRef.current
    ) {
      return;
    }
    hasTrackedSessionRef.current = true;
    void authApi.trackLogin().catch(trackError => {
      console.log('trackLogin failed during app init', trackError);
    });
  }, [bootstrapped, restoredFromStorage, tokens.token, isSuccess]);

  return { data, status };
};
