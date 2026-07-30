import React from 'react';
import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { Icon, type IconName } from '@/components';
import { useTheme } from '@/theme';
import { useUnreadMessageCount } from '@/hooks/useEngagement';

// Barra de pestañas del cliente. Con 6 pestañas, ajustamos tamaños para que los iconos
// y las etiquetas queden bien (etiquetas cortas + fuente compacta).
function tabIcon(name: IconName) {
  return ({ color, focused }: { color: string; focused: boolean }) => (
    <Icon name={name} color={color} size={focused ? 23 : 21} />
  );
}

export default function ClientTabsLayout() {
  const theme = useTheme();
  const unreadMsgs = useUnreadMessageCount();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.tabInactive,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: Platform.OS === 'ios' ? 86 : 62,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 28 : 6,
          paddingHorizontal: 2,
        },
        tabBarLabelStyle: { fontSize: 10, fontFamily: theme.fonts.body, fontWeight: '600' },
        tabBarItemStyle: { paddingHorizontal: 0 },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Inicio', tabBarIcon: tabIcon('home') }} />
      <Tabs.Screen name="book" options={{ title: 'Reservar', tabBarIcon: tabIcon('calendar') }} />
      <Tabs.Screen name="appointments" options={{ title: 'Citas', tabBarIcon: tabIcon('scissors') }} />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Chat',
          tabBarIcon: tabIcon('chat'),
          tabBarBadge: unreadMsgs > 0 ? (unreadMsgs > 9 ? '9+' : unreadMsgs) : undefined,
          tabBarBadgeStyle: { backgroundColor: theme.colors.danger, color: '#fff', fontSize: 10 },
        }}
      />
      <Tabs.Screen name="gallery" options={{ title: 'Galería', tabBarIcon: tabIcon('images') }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil', tabBarIcon: tabIcon('person') }} />
    </Tabs>
  );
}
