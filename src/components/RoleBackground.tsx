import React, { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, Line, RadialGradient, Stop } from 'react-native-svg';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/theme';
import type { Role } from '@/types';

// Acento dorado de la marca en rgba (misma paleta para los 3 roles).
const gold = (a: number) => `rgba(199,154,59,${a})`;

// --- Seda dorada / aurora: bandas de luz que se desplazan, rotan y "respiran" ---
interface BandCfg {
  top: number;
  height: number;
  duration: number;
  colors: [string, string, string, string, string];
  opacity: [number, number];
  tx: [number, number];
  ty: [number, number];
  rot: [number, number];
}

/** Una banda de luz dorada difuminada que fluye en bucle (ida y vuelta, muy lento). */
function SilkBand({ W, cfg }: { W: number; cfg: BandCfg }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration: cfg.duration, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [t, cfg.duration]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 1], cfg.opacity),
    transform: [
      { translateX: interpolate(t.value, [0, 1], cfg.tx) },
      { translateY: interpolate(t.value, [0, 1], cfg.ty) },
      { rotate: `${interpolate(t.value, [0, 1], cfg.rot)}deg` },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: -W * 0.35, top: cfg.top, width: W * 1.7, height: cfg.height }, style]}
    >
      <LinearGradient
        colors={cfg.colors}
        locations={[0, 0.3, 0.5, 0.7, 1]}
        start={{ x: 0, y: 0.15 }}
        end={{ x: 1, y: 0.85 }}
        style={{ flex: 1, borderRadius: cfg.height / 2 }}
      />
    </Animated.View>
  );
}

/** Capa animada del cliente: varias bandas de seda dorada superpuestas. */
function SilkBands({ W, H, dark }: { W: number; H: number; dark: boolean }) {
  const A = dark ? 1 : 0.82;
  // Tonos más saturados + un núcleo champán luminoso para dar vida al color.
  const warm = (a: number) => `rgba(230,182,84,${a * A})`;
  const g = (a: number) => `rgba(214,160,48,${a * A})`;
  const pale = (a: number) => `rgba(248,224,150,${a * A})`; // champán (núcleo brillante)
  const amber = (a: number) => `rgba(236,150,58,${a * A})`; // toque cálido

  const bands: BandCfg[] = [
    { top: H * -0.02, height: 210, duration: 16000, colors: ['rgba(230,182,84,0)', warm(0.24), pale(0.36), warm(0.24), 'rgba(230,182,84,0)'], opacity: [0.78, 1], tx: [-55, 45], ty: [-25, 22], rot: [-20, -12] },
    { top: H * 0.24, height: 240, duration: 23000, colors: ['rgba(248,224,150,0)', pale(0.2), pale(0.34), pale(0.2), 'rgba(248,224,150,0)'], opacity: [0.62, 0.95], tx: [45, -45], ty: [22, -26], rot: [10, 18] },
    { top: H * 0.46, height: 220, duration: 19000, colors: ['rgba(214,160,48,0)', g(0.26), pale(0.38), g(0.26), 'rgba(214,160,48,0)'], opacity: [0.7, 1], tx: [-45, 55], ty: [-18, 26], rot: [-27, -18] },
    { top: H * 0.64, height: 200, duration: 21000, colors: ['rgba(236,150,58,0)', amber(0.2), pale(0.3), amber(0.2), 'rgba(236,150,58,0)'], opacity: [0.55, 0.92], tx: [50, -40], ty: [-14, 24], rot: [14, 22] },
    { top: H * 0.8, height: 250, duration: 27000, colors: ['rgba(230,182,84,0)', warm(0.18), pale(0.28), warm(0.18), 'rgba(230,182,84,0)'], opacity: [0.55, 0.9], tx: [35, -55], ty: [26, -16], rot: [6, 14] },
  ];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {bands.map((b, i) => (
        <SilkBand key={i} W={W} cfg={b} />
      ))}
    </View>
  );
}

// PRNG determinista (mulberry32) → posiciones estables entre renders.
function makeRng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Fondo decorativo único por rol, sobre el degradado hero de la marca:
 *  - client (app): haz de luz dorado que gira lento (god rays) + halo → premium y elegante.
 *  - client (auth, estático): orbes bokeh suaves (como estaban login/registro/reseteo).
 *  - barber: franjas diagonales (poste de barbería) → nítido y con energía.
 *  - admin: retícula tipo "datos" con nodos → analítico y sobrio.
 */
export function RoleBackground({ role, animated = false }: { role?: Role; animated?: boolean }) {
  const theme = useTheme();
  const r = role ?? theme.role;
  const { width: W, height: H } = useWindowDimensions();
  const dark = theme.isDark;

  const art = useMemo(() => {
    if (r === 'barber') {
      const rng = makeRng(72);
      const step = (W + H) / 14;
      const lines = Array.from({ length: 16 }, (_, i) => {
        const x = -H + i * step;
        const thick = i % 3 === 0;
        return (
          <Line
            key={`l${i}`}
            x1={x}
            y1={H}
            x2={x + H}
            y2={0}
            stroke={gold(thick ? (dark ? 0.12 : 0.09) : dark ? 0.05 : 0.04)}
            strokeWidth={thick ? 3 : 1.2}
          />
        );
      });
      const sparks = Array.from({ length: 10 }, (_, i) => (
        <Circle key={`s${i}`} cx={rng() * W} cy={rng() * H} r={1.6 + rng() * 1.8} fill={gold(dark ? 0.5 : 0.4)} />
      ));
      return (
        <>
          <Circle cx={W * 0.85} cy={H * 0.12} r={130} fill="url(#glow)" />
          {lines}
          {sparks}
        </>
      );
    }

    if (r === 'admin') {
      const rng = makeRng(41);
      const cols = 6;
      const rows = 12;
      const grid: React.ReactNode[] = [];
      for (let c = 1; c < cols; c++) {
        const x = (c * W) / cols;
        grid.push(<Line key={`v${c}`} x1={x} y1={0} x2={x} y2={H} stroke={gold(dark ? 0.05 : 0.04)} strokeWidth={1} />);
      }
      for (let rw = 1; rw < rows; rw++) {
        const y = (rw * H) / rows;
        grid.push(<Line key={`h${rw}`} x1={0} y1={y} x2={W} y2={y} stroke={gold(dark ? 0.05 : 0.04)} strokeWidth={1} />);
      }
      const nodes: React.ReactNode[] = [];
      for (let c = 1; c < cols; c++) {
        for (let rw = 1; rw < rows; rw++) {
          const bright = rng() > 0.86;
          nodes.push(
            <Circle
              key={`n${c}-${rw}`}
              cx={(c * W) / cols}
              cy={(rw * H) / rows}
              r={bright ? 3 : 1.5}
              fill={gold(bright ? (dark ? 0.55 : 0.45) : dark ? 0.14 : 0.12)}
            />,
          );
        }
      }
      return (
        <>
          <Circle cx={W * 0.15} cy={H * 0.1} r={140} fill="url(#glow)" />
          {grid}
          {nodes}
        </>
      );
    }

    // client EN LA APP (animado): dos halos suaves que dan profundidad detrás de la seda.
    if (animated) {
      return (
        <>
          <Circle cx={W * 0.2} cy={H * 0.12} r={210} fill="url(#glow)" />
          <Circle cx={W * 0.85} cy={H * 0.82} r={230} fill="url(#glow)" />
        </>
      );
    }

    // client en AUTH (estático): orbes bokeh + polvo dorado (como estaban los formularios).
    const rng = makeRng(7);
    const orbs = Array.from({ length: 5 }, (_, i) => (
      <Circle key={`o${i}`} cx={rng() * W} cy={rng() * H} r={50 + rng() * 100} fill="url(#orb)" />
    ));
    const dust = Array.from({ length: 18 }, (_, i) => (
      <Circle key={`d${i}`} cx={rng() * W} cy={rng() * H} r={0.8 + rng() * 2} fill={gold(dark ? 0.4 : 0.3)} />
    ));
    return (
      <>
        <Circle cx={W * 0.2} cy={H * 0.12} r={150} fill="url(#glow)" />
        {orbs}
        {dust}
      </>
    );
  }, [r, W, H, dark, animated]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={theme.gradients.hero} style={StyleSheet.absoluteFill} />
      <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="orb" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="rgb(199,154,59)" stopOpacity={dark ? 0.18 : 0.14} />
            <Stop offset="1" stopColor="rgb(199,154,59)" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="rgb(222,170,70)" stopOpacity={dark ? 0.28 : 0.2} />
            <Stop offset="1" stopColor="rgb(222,170,70)" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        {art}
      </Svg>
      {r === 'client' && animated ? <SilkBands W={W} H={H} dark={dark} /> : null}
      {/* Máscara superior: funde el fondo con el header (evita un "corte" visible bajo la barra). */}
      <LinearGradient
        pointerEvents="none"
        colors={[theme.gradients.hero[0], 'transparent']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 56 }}
      />
    </View>
  );
}
