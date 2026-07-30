import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { RoleSurface } from '@/components';
import { useTheme } from '@/theme';
import { useSession } from '@/hooks/useAuth';
import { usePushNotifications } from '@/hooks/usePush';
import { useChatInbox } from '@/hooks/useChat';
import { roleHome } from '@/lib/routes';

export default function BarberLayout() {
  const theme = useTheme();
  const { status, isAuthenticated, user } = useSession();
  usePushNotifications(); // el barbero también registra su token de push
  useChatInbox();

  if (status === 'loading') return null;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  if (user?.role && user.role !== 'barber') {
    return <Redirect href={roleHome(user.role) as never} />;
  }

  return (
    <RoleSurface>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.gradients.hero[0] },
          headerTitleStyle: { color: theme.colors.text, fontFamily: theme.fonts.heading },
          headerTintColor: theme.colors.primary,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: 'transparent' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="chat/[conversationId]" options={{ title: 'Conversación' }} />
        <Stack.Screen name="notifications" options={{ headerShown: false }} />
        <Stack.Screen name="portfolio" options={{ title: 'Portafolio' }} />
      </Stack>
    </RoleSurface>
  );
}
