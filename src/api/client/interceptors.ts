import type { AxiosError, AxiosInstance } from 'axios';
import { store } from '../../store/store';
import { showMaintenanceModal } from '../../store/uiSlice';
import { getAccessToken } from './authToken';

export const attachInterceptors = (client: AxiosInstance): void => {
  client.interceptors.request.use(config => {
    const accessToken = getAccessToken();
    if (accessToken) {
      const headers: any = config.headers;
      if (headers && typeof headers.set === 'function') {
        headers.set('accessToken', accessToken);
      } else {
        config.headers = { ...(headers || {}), accessToken } as any;
      }
    }
    return config;
  });

  client.interceptors.response.use(
    response => response,
    (error: AxiosError) => {
      const status = error.response?.status;
      if (status === 503) {
        store.dispatch(showMaintenanceModal());
      }
      return Promise.reject(error);
    }
  );
};
