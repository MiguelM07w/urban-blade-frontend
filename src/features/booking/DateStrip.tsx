import React from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from '@/components';
import { useTheme } from '@/theme';

const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

interface Props {
  date: Date;
  selected: boolean;
  isToday: boolean;
  onPress: () => void;
}

/** Celda de fecha propia del agendamiento: pastilla vertical con relleno dorado al elegir. */
export function DateCell({ date, selected, isToday, onPress }: Props) {
  const theme = useTheme();

  const content = (
    <View style={{ alignItems: 'center', paddingVertical: theme.spacing.sm }}>
      <AppText
        variant="caption"
        color={selected ? theme.colors.onPrimary : theme.colors.textMuted}
        style={{ fontSize: 10 }}
      >
        {DOW[date.getDay()]}
      </AppText>
      <AppText weight="bold" color={selected ? theme.colors.onPrimary : theme.colors.text} style={{ fontSize: 18, marginTop: 2 }}>
        {date.getDate()}
      </AppText>
      {isToday && !selected ? (
        <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: theme.colors.primary, marginTop: 4 }} />
      ) : (
        <View style={{ height: 4, marginTop: 4 }} />
      )}
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 56,
        borderRadius: theme.radius.lg,
        overflow: 'hidden',
        marginRight: theme.spacing.sm,
        borderWidth: selected ? 0 : 1.5,
        borderColor: theme.colors.border,
      }}
    >
      {selected ? (
        <LinearGradient colors={theme.gradients.gold} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          {content}
        </LinearGradient>
      ) : (
        <View style={{ backgroundColor: theme.colors.surface }}>{content}</View>
      )}
    </Pressable>
  );
}
