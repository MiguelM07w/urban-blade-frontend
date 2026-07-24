import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

interface Props {
  icon?: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  actionIcon?: IconName;
  onAction?: () => void;
}

export function EmptyState({ icon = 'scissors', title, message, actionLabel, actionIcon, onAction }: Props) {
  const theme = useTheme();
  const { spacing, colors } = theme;
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, flex: 1 }}>
      <View
        style={{
          width: 84,
          height: 84,
          borderRadius: 42,
          backgroundColor: colors.primarySoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: spacing.lg,
        }}
      >
        <Icon name={icon} size={38} color={colors.primary} />
      </View>
      <AppText variant="subtitle" align="center" style={{ marginBottom: spacing.xs }}>
        {title}
      </AppText>
      {message ? (
        <AppText variant="body" muted align="center" style={{ marginBottom: spacing.lg, maxWidth: 280 }}>
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} icon={actionIcon} onPress={onAction} fullWidth={false} />
      ) : null}
    </View>
  );
}
