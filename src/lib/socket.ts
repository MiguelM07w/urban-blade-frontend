import { io, type Socket } from 'socket.io-client';
import { WS_BASE_URL } from '@/lib/env';

// The chat namespace lives at <origin>/chat and authenticates via the JWT in the
// handshake. The server derives the sender from the token — never send senderId.
export function createChatSocket(token: string): Socket {
  return io(`${WS_BASE_URL}/chat`, {
    auth: { token },
    transports: ['websocket'],
    autoConnect: true,
    reconnection: true,
  });
}
