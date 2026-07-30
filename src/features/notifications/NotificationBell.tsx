import React from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Icon } from '@/components';
import { useTheme } from '@/theme';
import { useCurrentUserId } from '@/hooks/useProfile';
import { useNotifications } from '@/hooks/useEngagement';
import { asArray } from '@/lib/collection';
import type { AppNotification } from '@/types';

/** Campana de notificaciones con contador de no leídas. Visible para acceso rápido. */
export function NotificationBell({ onPress, size = 44 }: { onPress: () => void; size?: number }) {
  const theme = useTheme();
  const userId = useCurrentUserId();
  const { data } = useNotifications(userId);
  const unread = asArray<AppNotification>(data).filter((n) => n && !n.isRead).length;

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.surfaceAlt,
        borderWidth: 1,
        borderColor: theme.colors.border,
      }}
      accessibilityRole="button"
      accessibilityLabel={`Notificaciones${unread > 0 ? `, ${unread} sin leer` : ''}`}
    >
      <Icon name="bell" size={size * 0.5} color={theme.colors.text} />
      {unread > 0 ? (
        <View
          style={{
            position: 'absolute',
            top: 2,
            right: 2,
            minWidth: 18,
            height: 18,
            borderRadius: 9,
            paddingHorizontal: 4,
            backgroundColor: theme.colors.danger,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1.5,
            borderColor: theme.colors.background,
          }}
        >
          <AppText color="#fff" style={{ fontSize: 10, fontWeight: '700' }}>
            {unread > 9 ? '9+' : unread}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}
