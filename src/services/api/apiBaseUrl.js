export function getApiBaseUrl(directApi, baseUrl) {
  if (!directApi) return '/api';
  if (!baseUrl) {
    throw new Error('VITE_API_BASE_URL is required when VITE_DIRECT_API=true.');
  }

  const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');
  return normalizedBaseUrl.endsWith('/api')
    ? normalizedBaseUrl
    : `${normalizedBaseUrl}/api`;
}
