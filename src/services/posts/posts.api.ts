import axios from 'axios';
import { api } from '../client/api';

export const postsApi = {
  /**
   * Uploads post media/recording to `/post/upload`.
   *
   * Some screens depend on handling `400` (inappropriate content) without throwing.
   */
  uploadPostMedia: async (
    formData: FormData
  ): Promise<{ status: number; data: any }> => {
    try {
      const response = await api.post('/post/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return { status: response.status, data: response.data };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return { status: error.response?.status || 0, data: error.response?.data };
      }
      throw error;
    }
  },
};
