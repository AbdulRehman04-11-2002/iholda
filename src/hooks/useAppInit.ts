import React, { useEffect, useState } from 'react';
import { useAppDispatch } from './useAppDispatch';
import { setUser } from '../store/userDataSlice';
import { setTokensAndQueryId } from '../store/auth/userSlice';
import { setUserInfo } from '../store/auth/userSlice';
import { storage } from '../storage/storage';
import RNBootSplash from 'react-native-bootsplash';
import { useSelector } from 'react-redux';
import { tokensSelector } from '../store/auth/userSelectors';
import { useCurrentUserProfileQuery } from '../services/auth/auth.query';

export const userAppInit = () => {
  const dispatch = useAppDispatch();
  const tokens = useSelector(tokensSelector);
  const [bootstrapped, setBootstrapped] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'FAILED' | 'SUCCESS'>('IDLE');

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
      dispatch(setUserInfo({ ...data.data.user, plasticAgent: data.data?.plasticAgent }));
      dispatch(setUser({ ...data.data.user, plasticAgent: data.data?.plasticAgent }));
    }
  }, [data]);

  return { data, status };
};
