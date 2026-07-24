import { http } from '@/api/client';
import type {
  Conversation,
  CreateConversationDto,
  Message,
  SendMessageDto,
} from '@/types';

export const chatApi = {
  createConversation: (body: CreateConversationDto) =>
    http.post<Conversation>('/chat/conversations', body),
  conversations: (userId: string) =>
    http.get<Conversation[]>(`/chat/conversations/${userId}`),
  messages: (conversationId: string) =>
    http.get<Message[]>(`/chat/conversations/${conversationId}/messages`),
  sendMessage: (body: SendMessageDto) => http.post<Message>('/chat/messages', body),
  markRead: (id: string) => http.patch<Message>(`/chat/messages/${id}/read`, {}),
};
