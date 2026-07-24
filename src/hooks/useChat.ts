import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import type { Socket } from 'socket.io-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatApi } from '@/api/endpoints';
import { qk } from '@/lib/queryKeys';
import { createChatSocket } from '@/lib/socket';
import { isExpoGo, notifyNewMessage } from '@/lib/notifications';
import { useAuthStore } from '@/stores/auth.store';
import type { CreateConversationDto, Message } from '@/types';

export type ChatHrefBase = '/(client)' | '/(barber)' | '/(admin)';

// Conversación que el usuario está viendo ahora mismo. La usamos para NO notificar
// mensajes de la conversación abierta.
let activeConversationId: string | null = null;
export const setActiveConversation = (id: string | null) => {
  activeConversationId = id;
};

export function useConversations(userId?: string) {
  return useQuery({
    queryKey: qk.chat.conversations(userId ?? ''),
    queryFn: () => chatApi.conversations(userId as string),
    enabled: !!userId,
    refetchInterval: 30_000,
  });
}

export function useMessages(conversationId?: string) {
  return useQuery({
    queryKey: qk.chat.messages(conversationId ?? ''),
    queryFn: () => chatApi.messages(conversationId as string),
    enabled: !!conversationId,
  });
}

export function useCreateConversation() {
  return useMutation({
    mutationFn: (dto: CreateConversationDto) => chatApi.createConversation(dto),
  });
}

/**
 * Inicia (o reutiliza) una conversación con OTRO USUARIO y navega al hilo.
 * El chat opera sobre `User`: para escribir a un barbero se pasa `barber.user._id`,
 * NO el `barber._id`. createConversation es idempotente en el backend.
 */
export function useStartChat() {
  const router = useRouter();
  const myId = useAuthStore((s) => s.user?.id);
  const create = useCreateConversation();

  const start = async (
    otherUserId: string | undefined,
    hrefBase: ChatHrefBase,
    appointment?: string,
  ) => {
    if (!myId || !otherUserId) return;
    const conv = await create.mutateAsync({
      participants: [myId, otherUserId],
      ...(appointment ? { appointment } : {}),
    });
    router.push(`${hrefBase}/chat/${conv._id}` as never);
  };

  return { start, isPending: create.isPending };
}

/**
 * Live chat for one conversation. Opens a socket with the current access token,
 * joins the room, and merges incoming `newMessage` events into the messages cache
 * (deduped by _id). Recreates the socket if the token changes (post-refresh).
 */
export function useChatThread(conversationId?: string) {
  const qc = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  const appendMessage = useCallback(
    (msg: Message) => {
      if (!conversationId) return;
      qc.setQueryData<Message[]>(qk.chat.messages(conversationId), (old) => {
        const list = old ?? [];
        if (list.some((m) => m._id === msg._id)) return list;
        return [...list, msg];
      });
    },
    [conversationId, qc],
  );

  useEffect(() => {
    if (!conversationId || !accessToken) return;
    setActiveConversation(conversationId); // estás viendo esta conversación
    const socket = createChatSocket(accessToken);
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('joinConversation', { conversationId });
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('newMessage', (msg: Message) => appendMessage(msg));

    return () => {
      setActiveConversation(null);
      socket.off('newMessage');
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [conversationId, accessToken, appendMessage]);

  const send = useCallback(
    async (content: string) => {
      const text = content.trim();
      if (!text || !conversationId) return;
      const socket = socketRef.current;
      if (socket?.connected) {
        // Server derives sender from the token and echoes newMessage to the room.
        socket.emit('sendMessage', { conversation: conversationId, type: 'text', content: text });
      } else {
        // Fallback: REST send, then merge the returned message.
        const msg = await chatApi.sendMessage({ conversation: conversationId, type: 'text', content: text });
        appendMessage(msg);
      }
    },
    [conversationId, appendMessage],
  );

  return { connected, send };
}

/**
 * Escucha global de mensajes (bandeja). Se une a TODAS las conversaciones del usuario y,
 * ante un `newMessage` de otra persona que NO estés viendo, dispara una notificación local
 * y refresca la bandeja (última vista previa). Móntalo una vez por rol (en el layout).
 */
export function useChatInbox() {
  const qc = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);
  const myId = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    if (!accessToken || !myId) return;
    const socket = createChatSocket(accessToken);

    const joinAll = async () => {
      try {
        const convs = await chatApi.conversations(myId);
        for (const c of convs) socket.emit('joinConversation', { conversationId: c._id });
      } catch {
        // ignore
      }
    };

    socket.on('connect', joinAll);
    socket.on('newMessage', (msg: Message) => {
      // Mantén la caché de mensajes al día (dedup).
      qc.setQueryData<Message[]>(qk.chat.messages(msg.conversation), (old) => {
        const list = old ?? [];
        if (list.some((m) => m._id === msg._id)) return list;
        return [...list, msg];
      });
      // Refresca la bandeja (vista previa + orden).
      qc.invalidateQueries({ queryKey: qk.chat.conversations(myId) });
      // El backend crea SIEMPRE una notificación `nuevo_mensaje` para el destinatario;
      // refrescamos la bandeja/campana para que el badge de no leídos aparezca al momento.
      if (msg.sender !== myId) {
        qc.invalidateQueries({ queryKey: qk.notifications.byUser(myId) });
      }
      // Aviso local: solo si es de otra persona, NO estás viendo esa conversación y
      // corremos en Expo Go. En un dev build el push real (FCM) ya entrega el aviso,
      // así que evitamos el doble aviso no disparando también el local.
      if (msg.sender !== myId && activeConversationId !== msg.conversation && isExpoGo()) {
        void notifyNewMessage({ conversationId: msg.conversation, body: msg.content });
      }
    });

    return () => {
      socket.off('connect', joinAll);
      socket.off('newMessage');
      socket.disconnect();
    };
  }, [accessToken, myId, qc]);
}
