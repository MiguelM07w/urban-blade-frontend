import React from 'react';
import { ConversationList } from '@/features/chat/ConversationList';

export default function AdminChatScreen() {
  return <ConversationList hrefBase="/(admin)" showBarbers />;
}
