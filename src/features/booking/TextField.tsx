import React, { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { AppText, Icon, type IconName } from '@/components';
import { useTheme } from '@/theme';

interface Props extends TextInputProps {
  label?: string;
  icon?: IconName;
}

/** Campo de texto propio del agendamiento (cupón, notas): borde que resalta al enfocar. */
export function TextField({ label, icon, style, ...rest }: Props) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ marginBottom: theme.spacing.md }}>
      {label ? (
        <AppText variant="label" muted style={{ marginBottom: theme.spacing.xs }}>
          {label}
        </AppText>
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderWidth: 1.5,
          borderColor: focused ? theme.colors.primary : theme.colors.border,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.surface,
          paddingHorizontal: theme.spacing.md,
          minHeight: 52,
        }}
      >
        {icon ? (
          <Icon
            name={icon}
            size={16}
            color={focused ? theme.colors.primary : theme.colors.textMuted}
            style={{ marginRight: theme.spacing.sm }}
          />
        ) : null}
        <TextInput
          style={[
            { flex: 1, color: theme.colors.text, fontFamily: theme.fonts.body, fontSize: theme.fontSizes.md, paddingVertical: 14 },
            style,
          ]}
          placeholderTextColor={theme.colors.textMuted}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...rest}
        />
      </View>
    </View>
  );
}
