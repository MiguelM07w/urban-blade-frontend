import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { useSession } from '@/hooks/useAuth';
import { roleHome } from '@/lib/routes';

export default function AuthLayout() {
  const { isAuthenticated, user } = useSession();

  // Already signed in → don't show auth screens.
  if (isAuthenticated) {
    return <Redirect href={roleHome(user?.role) as never} />;
  }

  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />;
}
