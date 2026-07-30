import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { PHONE_DEFAULT_PREFIX } from '@/lib/validation';
import { AppText } from './AppText';
import { Input } from './Input';

interface Props {
  label?: string;
  value: string;
  onChangeText: (digits: string) => void;
  onBlur?: () => void;
  error?: string;
  placeholder?: string;
}

/** Campo de teléfono con el código de país (+52) fijo y no editable — `value`/
 * `onChangeText` solo manejan los 10 dígitos locales; concatena `PHONE_DEFAULT_PREFIX`
 * al enviar. */
export function PhoneInput({
  label = 'Teléfono',
  value,
  onChangeText,
  onBlur,
  error,
  placeholder = '55 1234 5678',
}: Props) {
  const theme = useTheme();
  return (
    <View>
      {label ? (
        <AppText variant="label" muted style={{ marginBottom: theme.spacing.xs }}>
          {label}
        </AppText>
      ) : null}
      {/* alignItems: 'flex-start' — sin esto, el row estira el chip "+52" a la altura
          TOTAL del Input (que incluye su marginBottom interno). */}
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm, alignItems: 'flex-start' }}>
        <View
          style={{
            minHeight: 52,
            paddingHorizontal: theme.spacing.md,
            borderWidth: 1.5,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.surfaceAlt,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AppText weight="semibold">{PHONE_DEFAULT_PREFIX}</AppText>
        </View>
        <View style={{ flex: 1 }}>
          <Input
            placeholder={placeholder}
            keyboardType="number-pad"
            autoComplete="tel"
            leftIcon="phone"
            maxLength={10}
            value={value}
            onChangeText={(t) => onChangeText(t.replace(/\D/g, '').slice(0, 10))}
            onBlur={onBlur}
            error={error}
          />
        </View>
      </View>
    </View>
  );
}
