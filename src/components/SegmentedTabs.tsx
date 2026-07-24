import React from 'react';
import { Pressable, View, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

export interface Segment<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  style?: ViewStyle;
}

/** Control segmentado (Próximas/Pasadas, Día/Semana/Mes, etc.). */
export function SegmentedTabs<T extends string>({ segments, value, onChange, style }: Props<T>) {
  const theme = useTheme();
  const { colors, radius, spacing, shadow } = theme;
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          backgroundColor: colors.surfaceAlt,
          borderRadius: radius.md,
          padding: 4,
        },
        style,
      ]}
    >
      {segments.map((seg) => {
        const active = seg.value === value;
        return (
          <Pressable
            key={seg.value}
            onPress={() => onChange(seg.value)}
            style={{
              flex: 1,
              paddingVertical: spacing.sm,
              borderRadius: radius.sm,
              alignItems: 'center',
              backgroundColor: active ? colors.surface : 'transparent',
              ...(active ? shadow.sm : {}),
            }}
          >
            <AppText variant="label" color={active ? colors.primary : colors.textMuted}>
              {seg.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
