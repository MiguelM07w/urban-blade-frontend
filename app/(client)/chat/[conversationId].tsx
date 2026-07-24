import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ChatThreadView } from '@/features/chat/ChatThreadView';

export default function ClientChatThreadScreen() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  return <ChatThreadView conversationId={conversationId} />;
}
