import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '@/theme';
import type { FontWeightToken } from '@/theme/tokens';

type Variant = 'display' | 'title' | 'subtitle' | 'body' | 'caption' | 'label';

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
  muted?: boolean;
  weight?: FontWeightToken;
  align?: TextStyle['textAlign'];
  transform?: TextStyle['textTransform'];
}

export function AppText({
  variant = 'body',
  color,
  muted,
  weight,
  align,
  transform,
  style,
  children,
  ...rest
}: Props) {
  const theme = useTheme();
  const { colors, fontSizes, fontWeights, fonts } = theme;

  const isHeading = variant === 'display' || variant === 'title' || variant === 'subtitle';

  const base: TextStyle = {
    color: color ?? (muted ? colors.textMuted : colors.text),
    fontFamily: isHeading ? fonts.heading : fonts.body,
    letterSpacing: fonts.letterSpacing,
  };

  const byVariant: Record<Variant, TextStyle> = {
    display: {
      fontSize: fontSizes.display,
      fontWeight: fontWeights.heavy,
      textTransform: fonts.headingTransform,
    },
    title: {
      fontSize: fontSizes.xxl,
      fontWeight: fontWeights.bold,
      textTransform: fonts.headingTransform,
    },
    subtitle: { fontSize: fontSizes.lg, fontWeight: fontWeights.semibold },
    body: { fontSize: fontSizes.md, fontWeight: fontWeights.regular },
    caption: { fontSize: fontSizes.xs, fontWeight: fontWeights.regular },
    label: { fontSize: fontSizes.sm, fontWeight: fontWeights.semibold },
  };

  return (
    <Text
      style={[
        base,
        byVariant[variant],
        weight ? { fontWeight: fontWeights[weight] } : null,
        align ? { textAlign: align } : null,
        transform ? { textTransform: transform } : null,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
