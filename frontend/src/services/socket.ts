import { io, Socket } from 'socket.io-client';

const BACKEND_SOCKET_URL = 'http://localhost:5000';

export const socket: Socket = io(BACKEND_SOCKET_URL, {
  autoConnect: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 2000
});

socket.on('connect', () => {
  console.log('[Socket.io Client] Connected to backend gateway');
});

socket.on('disconnect', () => {
  console.log('[Socket.io Client] Disconnected from backend gateway');
});
