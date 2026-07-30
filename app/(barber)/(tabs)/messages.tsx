import React from 'react';
import { ConversationList } from '@/features/chat/ConversationList';

export default function BarberMessagesScreen() {
  return <ConversationList hrefBase="/(barber)" showAdmins />;
}
