import React from 'react';
import { View } from 'react-native';
import { AppText, Icon } from '@/components';
import { useTheme } from '@/theme';

/** Aviso de restricción por Trust Score, propio del agendamiento. */
export function TrustWarningCard({ message }: { message: string }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: theme.spacing.md,
        padding: theme.spacing.md,
        borderRadius: theme.radius.lg,
        backgroundColor: 'rgba(233,162,59,0.12)',
        borderWidth: 1,
        borderColor: theme.colors.warning,
        marginBottom: theme.spacing.lg,
        alignItems: 'flex-start',
      }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 10,
          backgroundColor: 'rgba(233,162,59,0.2)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="warning" size={16} color={theme.colors.warning} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText weight="semibold" color={theme.colors.warning}>
          Reserva restringida
        </AppText>
        <AppText variant="caption" muted style={{ marginTop: 2 }}>
          {message}
        </AppText>
      </View>
    </View>
  );
}
