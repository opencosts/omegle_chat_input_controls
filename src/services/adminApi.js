import axios from 'axios';

const apiBase = import.meta.env.VITE_DIRECT_API === 'true'
  ? import.meta.env.VITE_API_BASE_URL
  : '/api';

const adminApi = axios.create({
  baseURL: apiBase,
  withCredentials: true,
});

export function getAdminLoginUrl() {
  return `${apiBase}/v1/admin/auth/login`;
}

export default adminApi;
