import React from 'react';
import { ConversationList } from '@/features/chat/ConversationList';

export default function ClientMessagesScreen() {
  return <ConversationList hrefBase="/(client)" showBarbers />;
}
