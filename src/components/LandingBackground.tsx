import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, Line, RadialGradient, Stop } from 'react-native-svg';
import { useTheme } from '@/theme';

const gold = (a: number) => `rgba(199,154,59,${a})`;

/**
 * Fondo premium de la landing: degradado hero + reflector dorado superior, un halo
 * inferior y aros/haces muy tenues. Estático y sobrio (sin partículas ni destellos).
 */
export function LandingBackground() {
  const theme = useTheme();
  const { width: W, height: H } = useWindowDimensions();
  const dark = theme.isDark;
  const cx = W * 0.5;
  const cy = H * 0.14;
  const maxDim = Math.max(W, H);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={theme.gradients.hero} style={StyleSheet.absoluteFill} />
      <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="lglow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="rgb(199,154,59)" stopOpacity={dark ? 0.2 : 0.14} />
            <Stop offset="1" stopColor="rgb(199,154,59)" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        {/* Reflector dorado detrás del hero + halo inferior */}
        <Circle cx={cx} cy={cy} r={W * 0.72} fill="url(#lglow)" />
        <Circle cx={W * 0.92} cy={H * 0.86} r={W * 0.5} fill="url(#lglow)" />

        {/* Aros concéntricos muy tenues (profundidad de reflector) */}
        {[0.32, 0.5, 0.72].map((f, i) => (
          <Circle key={`r${i}`} cx={cx} cy={cy} r={maxDim * f} stroke={gold(dark ? 0.05 : 0.04)} strokeWidth={1} fill="none" />
        ))}

        {/* Dos haces diagonales sutiles, como luz de estudio */}
        <Line x1={cx} y1={cy} x2={-W * 0.15} y2={H} stroke={gold(dark ? 0.05 : 0.035)} strokeWidth={1.5} />
        <Line x1={cx} y1={cy} x2={W * 1.15} y2={H} stroke={gold(dark ? 0.05 : 0.035)} strokeWidth={1.5} />
      </Svg>
    </View>
  );
}
