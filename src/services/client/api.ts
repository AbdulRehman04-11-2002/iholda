import axios from 'axios';
import { API_BASE_URL } from './baseUrl';
import { attachInterceptors } from './interceptors';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

attachInterceptors(api);

