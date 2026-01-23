import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Api from '../services/Api';
import { useAppDispatch } from './useAppDispatch';
import { clearUser, setUser } from '../store/userDataSlice';
import { setInvitees } from '../store/settings/inviteeSlice';
import { setTokensAndQueryId } from '../store/auth/userSlice';
import { setUserInfo } from '../store/auth/userSlice';
import { storage } from '../../App';
import RNBootSplash from 'react-native-bootsplash';

export const userAppInit = () => {
  const dispatch = useAppDispatch();
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'FAILED' | 'SUCCESS'>('IDLE');
  const { data, refetch } = useQuery({
    queryKey: ['currentUserProfile'],
    queryFn: Api.getUserProfile0,
    refetchOnMount: false,
  });

  const getTokensAndQueryId = async (key: string) => {
    if (!key) {
      return;
    }

    const result = storage.getString(key);

    if (result) {
      const { accessToken, refreshToken } = JSON.parse(result);
      await Api.setToken(accessToken);
      console.log(accessToken, 'popopo');
      dispatch(setTokensAndQueryId({ accessToken, refreshToken }));
      return { accessToken, refreshToken };
    }
    return;
  };

  const getProfile = async () => {
    setStatus('LOADING');
    const result = await getTokensAndQueryId('tokensAndQueryId');

    if (result) {
      await refetch()
        .then(response => {
          setStatus(response.data ? 'SUCCESS' : 'FAILED');
          console.log(response, 'response');
          console.log(Api.token, 'token');
        })
        .catch(() => setStatus('FAILED'));
    } else {
      setStatus('FAILED');
    }
  };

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

  useEffect(() => {
    getProfile();
  }, []);

  return { data, status };
};
