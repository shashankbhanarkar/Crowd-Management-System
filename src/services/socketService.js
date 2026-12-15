import { io } from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';

// A module-level singleton guarantees we never open two connections
// (React StrictMode mounts effects twice in development).
let socket = null;

export const connectSocket = (token) => {
  if (!SOCKET_URL) return null; // URL is not provided in the assignment - must come from env.
  if (socket) return socket;
  socket = io(SOCKET_URL, {
    // CONFIRM: how the server expects the token (auth payload vs header vs query).
    auth: { token },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
  });
  return socket;
};

export const disconnectSocket = () => {
  if (!socket) return;
  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
};
