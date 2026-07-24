import React, { forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  secure?: boolean;
  leftIcon?: IconName;
  right?: React.ReactNode;
}

export const Input = forwardRef<TextInput, Props>(function Input(
  { label, error, hint, secure, leftIcon, right, style, ...rest },
  ref,
) {
  const theme = useTheme();
  const { colors, radius, spacing, fontSizes } = theme;
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secure);

  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={{ marginBottom: spacing.md }}>
      {label ? (
        <AppText variant="label" muted style={{ marginBottom: spacing.xs }}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.field,
          {
            borderColor,
            backgroundColor: colors.surface,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
          },
        ]}
      >
        {leftIcon ? (
          <Icon
            name={leftIcon}
            size={18}
            color={error ? colors.danger : focused ? colors.primary : colors.textMuted}
            style={{ marginRight: spacing.sm }}
          />
        ) : null}
        <TextInput
          ref={ref}
          style={[
            styles.input,
            { color: colors.text, fontSize: fontSizes.md, fontFamily: theme.fonts.body },
            style,
          ]}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoCapitalize={rest.autoCapitalize ?? 'none'}
          {...rest}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Mostrar contraseña' : 'Ocultar contraseña'}
          >
            <Icon name={hidden ? 'eye' : 'eyeOff'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : (
          right
        )}
      </View>
      {error ? (
        <AppText variant="caption" color={colors.danger} style={{ marginTop: spacing.xs }}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" muted style={{ marginTop: spacing.xs }}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    minHeight: 52,
  },
  input: { flex: 1, paddingVertical: 14 },
});
