import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { useTheme } from '@/theme';
import { useSession } from '@/hooks/useAuth';
import { usePushNotifications } from '@/hooks/usePush';
import { useChatInbox } from '@/hooks/useChat';
import { roleHome } from '@/lib/routes';

export default function AdminLayout() {
  const theme = useTheme();
  const { status, isAuthenticated, user } = useSession();
  usePushNotifications();
  useChatInbox();

  if (status === 'loading') return null;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  if (user?.role && user.role !== 'admin') {
    return <Redirect href={roleHome(user.role) as never} />;
  }

  // Sin header nativo: cada pantalla usa AdminScreen (fondo con degradado + título propio).
  // Excepción: el hilo de chat sí necesita header nativo con botón "atrás".
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen
        name="chat/[conversationId]"
        options={{
          headerShown: true,
          title: 'Conversación',
          headerStyle: { backgroundColor: theme.colors.background },
          headerTitleStyle: { color: theme.colors.text, fontFamily: theme.fonts.heading },
          headerTintColor: theme.colors.primary,
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="notifications"
        options={{
          headerShown: true,
          title: 'Notificaciones',
          headerStyle: { backgroundColor: theme.colors.background },
          headerTitleStyle: { color: theme.colors.text, fontFamily: theme.fonts.heading },
          headerTintColor: theme.colors.primary,
          headerShadowVisible: false,
        }}
      />
    </Stack>
  );
}
