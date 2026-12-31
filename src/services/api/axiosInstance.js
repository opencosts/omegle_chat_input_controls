import axios from 'axios';
import { getApiErrorMessage } from '../../utils/apiErrors.js';
import { getApiBaseUrl } from './apiBaseUrl.js';

const apiClient = axios.create({
  baseURL: getApiBaseUrl(
    import.meta.env.VITE_DIRECT_API === 'true',
    import.meta.env.VITE_API_BASE_URL,
  ),
});

apiClient.interceptors.request.use((config) => {
  const token = window.sessionStorage.getItem('guestSessionToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.sessionStorage.removeItem('guestSessionToken');
    }
    if (error instanceof Error) error.message = getApiErrorMessage(error);
    return Promise.reject(error);
  },
);

export default apiClient;
