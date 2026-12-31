import axios from 'axios';
import { getApiBaseUrl } from './api/apiBaseUrl.js';

const adminApi = axios.create({
  baseURL: getApiBaseUrl(
    import.meta.env.VITE_DIRECT_API === 'true',
    import.meta.env.VITE_API_BASE_URL,
  ),
  withCredentials: true,
});

export default adminApi;
