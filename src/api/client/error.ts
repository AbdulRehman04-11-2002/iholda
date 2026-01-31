import axios from 'axios';

export const getApiErrorMessage = (error: unknown, fallback = 'Something went wrong') => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as any;
    if (typeof data === 'string' && data.trim().length) return data;
    if (data?.message) return String(data.message);
    if (typeof data?.data === 'string' && data.data.trim().length) return String(data.data);
    if (data?.data?.message) return String(data.data.message);
    if (data?.data?.msg) return String(data.data.msg);
    if (data?.msg) return String(data.msg);
    return fallback;
  }

  const message = (error as any)?.message;
  if (typeof message === 'string' && message.trim().length) {
    try {
      const parsed = JSON.parse(message);
      return parsed?.message || parsed?.data?.message || message;
    } catch {
      return message;
    }
  }

  return fallback;
};
