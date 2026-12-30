import { io } from 'socket.io-client';

export function createChatSocket(token) {
  const socketUrl = import.meta.env.VITE_DIRECT_API === 'true'
    ? import.meta.env.VITE_SOCKET_URL
    : window.location.origin;

  return io(socketUrl, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
  });
}
