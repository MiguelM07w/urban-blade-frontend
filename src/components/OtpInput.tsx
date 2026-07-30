import React, { useRef } from 'react';
import { TextInput, View, type NativeSyntheticEvent, type TextInputKeyPressEventData } from 'react-native';
import { useTheme } from '@/theme';

interface Props {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
}

/**
 * Casillero de código de un solo dígito por caja (ej. código de recuperación de 6
 * dígitos). Avanza sola al siguiente casillero al escribir, retrocede con Backspace
 * en una caja vacía, y si el usuario pega el código completo en la primera caja lo
 * reparte en todas.
 */
export function OtpInput({ length = 6, value, onChange, error }: Props) {
  const theme = useTheme();
  const refs = useRef<Array<TextInput | null>>([]);

  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  const setDigit = (i: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (clean.length > 1) {
      // Pegaron el código completo en una sola caja: se reparte.
      const full = clean.slice(0, length);
      onChange(full);
      refs.current[Math.min(full.length, length - 1)]?.focus();
      return;
    }
    const next = digits.slice();
    next[i] = clean;
    onChange(next.join(''));
    if (clean && i < length - 1) refs.current[i + 1]?.focus();
  };

  const onKeyPress = (i: number, e: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  };

  return (
    <View style={{ flexDirection: 'row', gap: theme.spacing.sm, justifyContent: 'center' }}>
      {digits.map((d, i) => (
        <TextInput
          key={i}
          ref={(r) => {
            refs.current[i] = r;
          }}
          value={d}
          onChangeText={(t) => setDigit(i, t)}
          onKeyPress={(e) => onKeyPress(i, e)}
          keyboardType="number-pad"
          maxLength={i === 0 ? length : 1}
          selectTextOnFocus
          style={{
            width: 44,
            height: 52,
            borderRadius: theme.radius.md,
            borderWidth: 1.5,
            borderColor: error ? theme.colors.danger : theme.colors.border,
            backgroundColor: theme.colors.surface,
            color: theme.colors.text,
            fontSize: theme.fontSizes.lg,
            fontWeight: '700',
            fontFamily: theme.fonts.body,
            textAlign: 'center',
          }}
        />
      ))}
    </View>
  );
}
