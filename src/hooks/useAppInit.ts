import { useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import Api from '../services/Api';
import { useAppDispatch } from './useAppDispatch';
import { clearUser, setUser } from '../store/userDataSlice';
import { setInvitees } from '../store/settings/inviteeSlice';
import { setTokensAndQueryId } from '../store/auth/userSlice';
import { setUserInfo } from '../store/auth/userSlice';
import { storage } from '../../App';

export const userAppInit = () => {
  const dispatch = useAppDispatch();
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'FAILED' | 'SUCCESS'>('IDLE');
  const { data, refetch } = useQuery('currentUserProfile', Api.getUserProfile0, {
    refetchOnMount: false,
  });

  const getTokensAndQueryId = async (key: string) => {
    if (!key) {
      return;
    }

    const result = storage.getString(key);

    if (result) {
      const { queryId, accessToken, refreshToken } = JSON.parse(result);
      await Api._setToken(accessToken);
      console.log(accessToken, 'popopo');
      dispatch(setTokensAndQueryId({ queryId, accessToken, refreshToken }));
      Api.setQueryIdValue(queryId);
      return { queryId, accessToken, refreshToken };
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
    if (data) {
      console.log('🚀 ~ file: useAppInit.ts:62 ~ useEffect ~ data:', data.data);
      console.log('🚀 ~ file: useAppInit.ts:62 ~ useEffect ~ data:', data.data.user);
      dispatch(setUserInfo(data.data.user));
      dispatch(setUser(data.data.user));
    }
  }, [data]);

  useEffect(() => {
    getProfile();
  }, []);

  return { data, status };
};
