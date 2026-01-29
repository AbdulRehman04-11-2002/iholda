import type { AxiosError, AxiosInstance } from 'axios';
import { store } from '../../store/store';
import { showMaintenanceModal } from '../../store/uiSlice';
import { getAccessToken } from './authToken';

export const attachInterceptors = (client: AxiosInstance): void => {
  client.interceptors.request.use(config => {
    const accessToken = getAccessToken();
    if (accessToken) {
      config.headers = {
        ...(config.headers || {}),
        accessToken,
      };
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

