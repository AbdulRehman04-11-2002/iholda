import axios from 'axios';
import { api } from '../client/api';
import { getApiErrorMessage } from '../client/error';

export const mediaApi = {
  uploadImage: async ({ uri, type, name }: { uri: string; type: string; name: string }) => {
    try {
      const formData = new FormData();
      formData.append('images', { uri, type, name } as any);

      const response = await api.post('/media/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const payload = response.data as any;

      const isOk =
        payload?.status === true ||
        payload?.code === 200 ||
        payload?.statusCode === 200 ||
        payload?.success === true;

      if (!isOk) {
        const message = payload?.msg ?? payload?.message ?? 'Failed to upload image';
        throw new Error(message);
      }

      const url =
        payload?.data?.[0] ??
        payload?.data?.data?.[0] ??
        (Array.isArray(payload?.data) ? payload.data[0] : undefined);

      if (!url) throw new Error(payload?.msg ?? payload?.message ?? 'Failed to upload image');
      return url;
    } catch (error) {
      const data = axios.isAxiosError(error) ? (error.response?.data as any) : undefined;
      const message =
        (typeof data === 'string' && data.trim().length ? data : undefined) ??
        data?.message ??
        data?.msg ??
        getApiErrorMessage(error, 'Failed to upload image');
      throw new Error(message);
    }
  },
};

