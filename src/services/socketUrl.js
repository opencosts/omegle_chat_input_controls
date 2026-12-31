export function getSocketUrl(directApi, baseUrl, pageOrigin) {
  if (!directApi) return pageOrigin;
  if (!baseUrl) {
    throw new Error('VITE_SOCKET_URL is required when VITE_DIRECT_API=true.');
  }

  let socketOrigin;
  try {
    socketOrigin = new URL(baseUrl);
  } catch {
    throw new Error('VITE_SOCKET_URL must be an absolute backend URL.');
  }

  if (socketOrigin.protocol !== 'http:' && socketOrigin.protocol !== 'https:') {
    throw new Error('VITE_SOCKET_URL must use HTTP or HTTPS.');
  }
  return socketOrigin.origin;
}
