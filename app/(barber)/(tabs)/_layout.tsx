import React from 'react';
import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { Icon, type IconName } from '@/components';
import { useTheme } from '@/theme';
import { useUnreadMessageCount } from '@/hooks/useEngagement';

// Barra de pestañas del barbero.
function tabIcon(name: IconName) {
  return ({ color, focused }: { color: string; focused: boolean }) => (
    <Icon name={name} color={color} size={focused ? 25 : 23} />
  );
}

export default function BarberTabsLayout() {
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
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontFamily: theme.fonts.body, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="agenda" options={{ title: 'Agenda', tabBarIcon: tabIcon('calendar') }} />
      <Tabs.Screen name="queue" options={{ title: 'Fila', tabBarIcon: tabIcon('pending') }} />
      <Tabs.Screen name="stats" options={{ title: 'Métricas', tabBarIcon: tabIcon('stats') }} />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Mensajes',
          tabBarIcon: tabIcon('chat'),
          tabBarBadge: unreadMsgs > 0 ? (unreadMsgs > 9 ? '9+' : unreadMsgs) : undefined,
          tabBarBadgeStyle: { backgroundColor: theme.colors.danger, color: '#fff', fontSize: 10 },
        }}
      />
      <Tabs.Screen name="profile" options={{ title: 'Perfil', tabBarIcon: tabIcon('person') }} />
    </Tabs>
  );
}
