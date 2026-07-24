import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

export function Loading({ label }: { label?: string }) {
  const theme = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      {label ? (
        <AppText variant="caption" muted style={{ marginTop: theme.spacing.md }}>
          {label}
        </AppText>
      ) : null}
    </View>
  );
}
