import apiClient from './api/axiosInstance.js';

const TOKEN_KEY = 'guestSessionToken';
const GUEST_ID_KEY = 'guestSessionId';

export async function createGuestSession() {
  const response = await apiClient.post('/v1/sessions/guest');
  const { guestId, token } = response.data.data;
  if (typeof guestId !== 'string' || typeof token !== 'string') {
    throw new Error('The server returned an invalid guest session.');
  }
  window.sessionStorage.setItem(TOKEN_KEY, token);
  window.sessionStorage.setItem(GUEST_ID_KEY, guestId);
  return { guestId, token };
}

export async function getGuestSession() {
  const token = window.sessionStorage.getItem(TOKEN_KEY);
  const guestId = window.sessionStorage.getItem(GUEST_ID_KEY);
  if (token && guestId) {
    try {
      const response = await apiClient.get('/v1/config');
      return {
        guestId,
        token,
        iceServers: response.data.data.iceServers,
      };
    } catch (error) {
      if (error.response?.status !== 401) throw error;
    }
  }

  const session = await createGuestSession();
  const response = await apiClient.get('/v1/config');
  return {
    ...session,
    iceServers: response.data.data.iceServers,
  };
}
