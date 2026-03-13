import type {
  AuthRegisterResponseType,
  LoginParameters,
  OtpGenerateResponseType,
  ReferralCodeResponseType,
  WaitingNumberResponseType,
  ResetOtpVerificationResponseType,
  ResetPasswordResponseType,
  SignInResponseType,
  TrackLoginResponseType,
  UserProfileResponseType,
  UsernameAvailabilityResponseType,
  VerifyEmailBeforeRegisterResult,
  RegisterOtpVerificationResponseType,
  User,
} from '../../types/AuthTypes';
import axios from 'axios';
import { api } from '../client/api';
import { getApiErrorMessage, toApiError } from '../client/error';

export const authApi = {
  signIn: async (payload: LoginParameters): Promise<SignInResponseType> => {
    const response = await api.post<SignInResponseType>('/auth/login', {
      email: payload.email,
      password: payload.password,
      ...(payload.fcmToken ? { fcmToken: payload.fcmToken } : {}),
      role: 'user',
    });
    return response.data;
  },
  verifyEmailBeforeRegister: async ({
    email,
  }: {
    email: string;
  }): Promise<VerifyEmailBeforeRegisterResult> => {
    try {
      const response = await api.post<OtpGenerateResponseType>('/otp/generate', {
        email,
        role: 'user',
        type: 'REGISTER',
      });
      const payload = response.data;
      return {
        message: payload.msg,
        data: payload.data,
        navigateTo: 'ConfirmOtp',
      };
    } catch (error) {
      const data = axios.isAxiosError(error) ? error.response?.data : undefined;
      const statusCode = axios.isAxiosError(error) ? error.response?.status : undefined;
      const apiCode = (data as { code?: number } | undefined)?.code;
      const conflictMessageRaw =
        (data as { data?: unknown; message?: unknown; msg?: unknown } | undefined)?.data ??
        (data as { message?: unknown } | undefined)?.message ??
        (data as { msg?: unknown } | undefined)?.msg;
      const conflictMessage = typeof conflictMessageRaw === 'string' ? conflictMessageRaw : '';
      const isAlreadyRegistered =
        conflictMessage.toLowerCase().includes('already registered') ||
        conflictMessage.toLowerCase().includes('already exist');

      if ((statusCode === 409 || apiCode === 409) && isAlreadyRegistered) {
        return {
          message: conflictMessage || 'Email is already registered',
          data: (data as { data?: unknown } | undefined)?.data ?? data,
          navigateTo: 'SignIn',
        };
      }

      throw toApiError(error);
    }
  },
  getCurrentUserProfile: async (): Promise<UserProfileResponseType> => {
    const response = await api.get<UserProfileResponseType>('/user');
    return response.data;
  },
  trackLogin: async (accessToken?: string): Promise<TrackLoginResponseType> => {
    const response = await api.post<TrackLoginResponseType>(
      '/cp/track-login',
      {},
      accessToken ? { headers: { accessToken } } : undefined
    );
    return response.data;
  },
  getWaitingNumber: async (accessToken: string): Promise<WaitingNumberResponseType> => {
    const response = await api.get<WaitingNumberResponseType>('/auth/waiting-number', {
      headers: { accessToken },
    });
    return response.data;
  },
  updateCurrentUser: async (user: Partial<User>): Promise<unknown> => {
    const response = await api.put('/user', user);
    return response.data;
  },
  sendCodeForForgotPin: async ({ email }: { email: string }): Promise<OtpGenerateResponseType> => {
    const response = await api.post<OtpGenerateResponseType>('/otp/generate', {
      email,
      role: 'user',
      type: 'RESET',
    });
    return response.data;
  },
  resetPinCodeConfirm: async ({
    code,
    email,
  }: {
    code: string;
    email: string;
  }): Promise<ResetOtpVerificationResponseType> => {
    const response = await api.put<ResetOtpVerificationResponseType>('/otp/verify', {
      otp: code,
      email,
      type: 'RESET',
    });
    return response.data;
  },
  resetPinCodeFromCode: async ({ password }: { password: string }): Promise<ResetPasswordResponseType> => {
    const response = await api.put<ResetPasswordResponseType>('/auth/reset-password', {
      password,
      confirmPassword: password,
    });
    return response.data;
  },
  verifyOtp: async ({
    otp,
    email,
  }: {
    otp: string;
    email: string;
  }): Promise<RegisterOtpVerificationResponseType> => {
    const response = await api.put<RegisterOtpVerificationResponseType>('/otp/verify', {
      otp,
      type: 'REGISTER',
      email,
    });
    return response.data;
  },
  authRegister: async ({
    username,
    email,
    password,
    photo,
  }: {
    username: string;
    email: string;
    password: string;
    photo?: string;
  }): Promise<AuthRegisterResponseType> => {
    const response = await api.post<AuthRegisterResponseType>('/auth/register', {
      userName: username,
      role: 'user',
      email,
      password,
      fcmToken: 'abc',
      photo,
    });
    return response.data;
  },
  checkUsername: async ({
    username,
  }: {
    username: string;
  }): Promise<UsernameAvailabilityResponseType> => {
    try {
      const response = await api.post<UsernameAvailabilityResponseType>('/user/check-username', {
        userName: username,
      });
      return response.data;
    } catch (error) {
      throw toApiError(error);
    }
  },
  setReferralCode: async ({
    referralCode,
    accessToken,
  }: {
    referralCode: string;
    accessToken?: string;
  }): Promise<ReferralCodeResponseType> => {
    try {
      const response = await api.put<ReferralCodeResponseType>(
        '/user/referral-code',
        { referralCode: referralCode.toString() },
        accessToken ? { headers: { accessToken } } : undefined
      );
      return response.data;
    } catch (error) {
      throw toApiError(error, getApiErrorMessage(error));
    }
  },
};
