import { api } from '../client/api';
import { getApiErrorMessage } from '../client/error';
import { mediaUploadPaths } from './uploadPaths';

export type UploadedAudio = {
  url: string;
  duration: number;
  format: string;
  bytes: number;
};

export const mediaApi = {
  uploadImage: async ({ uri, type, name }: { uri: string; type: string; name: string }) => {
    try {
      const formData = new FormData();
      formData.append('images', { uri, type, name } as any);

      const response = await api.post(mediaUploadPaths.image, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const payload = response.data as any;

      const isOk =
        payload?.status === true ||
        payload?.code === 200 ||
        payload?.statusCode === 200 ||
        payload?.success === true;

      if (!isOk) {
        const message =
          (typeof payload?.data === 'string' && payload.data.trim().length ? payload.data : undefined) ??
          payload?.msg ??
          payload?.message ??
          'Failed to upload image';
        throw new Error(message);
      }

      const url =
        payload?.data?.[0] ??
        payload?.data?.data?.[0] ??
        (Array.isArray(payload?.data) ? payload.data[0] : undefined);

      if (!url) {
        throw new Error(
          (typeof payload?.data === 'string' && payload.data.trim().length ? payload.data : undefined) ??
            payload?.msg ??
            payload?.message ??
            'Failed to upload image'
        );
      }
      return url;
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  },
  uploadAudio: async ({ uri, type, name }: { uri: string; type: string; name: string }) => {
    try {
      const formData = new FormData();
      formData.append('audios', { uri, type, name } as any);

      const response = await api.post(mediaUploadPaths.audio, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const payload = response.data as any;
      const isOk =
        payload?.status === true ||
        payload?.code === 200 ||
        payload?.statusCode === 200 ||
        payload?.success === true;

      if (!isOk) {
        throw new Error(payload?.msg ?? payload?.message ?? 'Failed to upload audio');
      }

      const audio = payload?.data?.[0] as UploadedAudio | undefined;
      if (!audio?.url) {
        throw new Error(payload?.msg ?? payload?.message ?? 'Failed to upload audio');
      }

      return audio;
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    }
  },
};
