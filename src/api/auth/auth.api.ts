import type {
  LoginParameters,
  SignInResponseType,
  UserProfileResponseType,
} from '../../types/AuthTypes';
import axios from 'axios';
import { api } from '../client/api';
import { getApiErrorMessage } from '../client/error';

export const authApi = {
  signIn: async (payload: LoginParameters): Promise<SignInResponseType> => {
    const response = await api.post<SignInResponseType>('/auth/login', {
      email: payload.email,
      password: payload.password,
      fcmToken: payload.fcmToken,
      role: 'user',
    });
    return response.data;
  },
  verifyEmailBeforeRegister: async ({ email }: { email: string }) => {
    try {
      const response = await api.post('/otp/generate', { email, role: 'user', type: 'REGISTER' });
      const payload = response.data as any;
      console.log(payload, 'payload');
      return {
        message: payload?.msg ?? payload?.message,
        data: payload?.data,
        navigateTo: payload?.status === true ? 'ConfirmOtp' : undefined,
      };
    } catch (error) {
      const data = axios.isAxiosError(error) ? (error.response?.data as any) : undefined;

      const statusCode = axios.isAxiosError(error) ? error.response?.status : undefined;
      const apiCode = data?.code;
      const conflictMessageRaw = data?.data ?? data?.message ?? data?.msg;
      const conflictMessage = typeof conflictMessageRaw === 'string' ? conflictMessageRaw : '';
      const isAlreadyRegistered =
        conflictMessage.toLowerCase().includes('already registered') ||
        conflictMessage.toLowerCase().includes('already exist');

      if ((statusCode === 409 || apiCode === 409) && isAlreadyRegistered) {
        return {
          message: conflictMessage || 'Email is already registered',
          data: data?.data ?? data,
          navigateTo: 'SignIn',
        };
      }

      const message =
        (typeof data === 'string' && data.trim().length ? data : undefined) ??
        data?.data?.message ??
        data?.message ??
        data?.data ??
        getApiErrorMessage(error);

      const err: any = new Error(message);
      err.data = data?.data ?? data;
      console.log(err, 'err');
      throw err;
    }
  },
  getCurrentUserProfile: async (): Promise<UserProfileResponseType> => {
    const response = await api.get<UserProfileResponseType>('/user');
    return response.data;
  },
  getWaitingNumber: async (accessToken: string): Promise<any> => {
    const response = await api.get('/auth/waiting-number', { headers: { accessToken } });
    return response.data;
  },
  updateCurrentUser: async (user: any): Promise<any> => {
    const response = await api.put('/user', user);
    return response.data;
  },
  sendCodeForForgotPin: async ({ email }: { email: string }): Promise<any> => {
    const response = await api.post('/otp/generate', { email, role: 'user', type: 'RESET' });
    return response.data;
  },
  resetPinCodeConfirm: async ({ code, email }: { code: string; email: string }): Promise<any> => {
    const response = await api.put('/otp/verify', { otp: code, email, type: 'RESET' });
    return response.data;
  },
  resetPinCodeFromCode: async ({ password }: { password: string }): Promise<any> => {
    const response = await api.put('/auth/reset-password', {
      password,
      confirmPassword: password,
    });
    return response.data;
  },
  verifyOtp: async ({ otp, email }: { otp: string; email: string }): Promise<any> => {
    const response = await api.put('/otp/verify', { otp, type: 'REGISTER', email });
    return response.data;
  },
  authRegister: async ({
    username,
    email,
    password,
    fcmToken,
    photo,
  }: {
    username: string;
    email: string;
    password: string;
    fcmToken: string;
    photo?: any;
  }): Promise<any> => {
    const response = await api.post('/auth/register', {
      userName: username,
      role: 'user',
      email,
      password,
      fcmToken,
      photo,
    });
    return response.data;
  },
  checkUsername: async ({ username }: { username: string }): Promise<any> => {
    try {
      const response = await api.post('/user/check-username', { userName: username });
      return response.data;
    } catch (error) {
      const data = axios.isAxiosError(error) ? (error.response?.data as any) : undefined;
      const message =
        (typeof data === 'string' && data.trim().length ? data : undefined) ??
        data?.data?.message ??
        data?.message ??
        data?.msg ??
        getApiErrorMessage(error);
      throw new Error(typeof message === 'string' ? message : JSON.stringify(message));
    }
  },
  setReferralCode: async ({
    referralCode,
    accessToken,
  }: {
    referralCode: string;
    accessToken?: string;
  }): Promise<any> => {
    const response = await api.put(
      '/user/referral-code',
      { referralCode: referralCode.toString() },
      accessToken ? { headers: { accessToken } } : undefined
    );
    return response.data;
  },
};
