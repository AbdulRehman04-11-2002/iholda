import axios from 'axios';
import { api } from '../client/api';
import { getApiErrorMessage } from '../client/error';

export const referencesApi = {
  basicVerification: async ({
    gender,
    fullName,
    dob,
    email,
    city,
    country,
    referenceUsers,
  }: {
    gender: string;
    fullName: string;
    dob: string;
    email: string;
    city: string;
    country: string;
    referenceUsers: { user: string }[];
  }) => {
    const response = await api.put('/user/verify/basic', {
      gender,
      fullName,
      dob,
      email,
      city,
      country,
      referenceUsers,
    });
    return response.data;
  },

  searchUsers: async ({ searchText, page }: { searchText: string; page: number }) => {
    const response = await api.get('/user/suggestions', {
      params: { search: searchText, page, showAll: 1 },
    });
    return response.data;
  },

  getCommunityVerification: async () => {
    const response = await api.get('/user/community-verification');
    return response.data;
  },

  submitVerification: async () => {
    const response = await api.post('/user/submit-verification');
    return response.data;
  },

  submitLocalCreatorVerification: async () => {
    const response = await api.post('/user/apply-for-creator');
    return response.data;
  },

  getLocalCreator: async () => {
    const response = await api.get('/user/local-creator');
    return response.data;
  },

  referenceResponse: async (userId: string, status: string) => {
    const response = await api.put(`/user/verify/basic/${userId}`, { status });
    return response.data;
  },

  verifySelfie: async (formData: FormData) => {
    try {
      const response = await api.post('/user/verify-selfie', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      const data = axios.isAxiosError(error) ? (error.response?.data as any) : undefined;
      const message =
        data?.message ?? data?.msg ?? getApiErrorMessage(error, 'Failed to verify selfie');
      throw new Error(message);
    }
  },
};

