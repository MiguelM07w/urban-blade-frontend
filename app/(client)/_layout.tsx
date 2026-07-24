import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { RoleSurface } from '@/components';
import { useTheme } from '@/theme';
import { useSession } from '@/hooks/useAuth';
import { usePushNotifications } from '@/hooks/usePush';
import { useChatInbox } from '@/hooks/useChat';
import { roleHome } from '@/lib/routes';

export default function ClientLayout() {
  const theme = useTheme();
  const { status, isAuthenticated, user } = useSession();
  usePushNotifications();
  useChatInbox();

  if (status === 'loading') return null;
  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  // A signed-in barber/admin that lands here goes to their own area.
  if (user?.role && user.role !== 'client') {
    return <Redirect href={roleHome(user.role) as never} />;
  }

  return (
    <RoleSurface>
      <Stack
        screenOptions={{
          // Encabezado sólido (opaco) y no flotante: espaciado correcto y transición limpia
          // (no se transparenta con la pantalla anterior). Usa el tono superior del degradado.
          headerStyle: { backgroundColor: theme.gradients.hero[0] },
          headerTitleStyle: { color: theme.colors.text, fontFamily: theme.fonts.heading },
          headerTintColor: theme.colors.primary,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: 'transparent' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="service/[id]" options={{ title: 'Servicio' }} />
        <Stack.Screen name="barber/[id]" options={{ title: 'Barbero' }} />
        <Stack.Screen name="chat/[conversationId]" options={{ title: 'Conversación' }} />
        <Stack.Screen name="profile/edit" options={{ title: 'Editar perfil' }} />
        <Stack.Screen name="profile/favorites" options={{ title: 'Favoritos' }} />
        <Stack.Screen name="profile/history" options={{ title: 'Historial' }} />
        <Stack.Screen name="profile/tickets" options={{ title: 'Recibos' }} />
        <Stack.Screen name="profile/payments" options={{ title: 'Pagos' }} />
        <Stack.Screen name="profile/notifications" options={{ title: 'Notificaciones' }} />
        <Stack.Screen name="queue" options={{ title: 'Fila virtual' }} />
        <Stack.Screen name="gallery" options={{ title: 'Galería' }} />
        <Stack.Screen name="store/index" options={{ title: 'Tienda' }} />
        <Stack.Screen name="store/[id]" options={{ title: 'Producto' }} />
        <Stack.Screen name="cart" options={{ title: 'Carrito' }} />
        <Stack.Screen name="orders/index" options={{ title: 'Mis compras' }} />
        <Stack.Screen name="orders/[id]" options={{ title: 'Compra' }} />
        <Stack.Screen name="loyalty" options={{ title: 'Fidelización' }} />
        <Stack.Screen name="trust-score" options={{ title: 'Trust Score' }} />
        <Stack.Screen name="location" options={{ title: 'Ubicación' }} />
      </Stack>
    </RoleSurface>
  );
}
