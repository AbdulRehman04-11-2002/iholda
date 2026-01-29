import type { LoginParameters, SignInResponseType } from '../../types/AuthTypes';
import { api } from '../client/api';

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
  getCurrentUserProfile: async (): Promise<SignInResponseType> => {
    const response = await api.get<SignInResponseType>('/user');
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
