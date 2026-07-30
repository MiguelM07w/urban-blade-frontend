import React, { useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function makeRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const gold = (a: number) => `rgba(199,154,59,${a})`;
const champagne = (a: number) => `rgba(248,224,150,${a})`;

/** Celda teñida que respira muy despacio en opacidad — le da vida a la cuadrícula
 * sin que se note como "movimiento", solo como un brillo que va y viene. */
function LiveCell({
  x,
  y,
  w,
  h,
  from,
  to,
  duration,
  delay,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  from: number;
  to: number;
  duration: number;
  delay: number;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [t, duration, delay]);

  const animatedProps = useAnimatedProps(() => ({
    fillOpacity: interpolate(t.value, [0, 1], [from, to]),
  }));

  return <AnimatedRect x={x} y={y} width={w} height={h} fill={gold(1)} animatedProps={animatedProps} />;
}

/** Chispa diminuta que titila muy despacio — un puñado nada más, para no saturar. */
function Twinkle({ cx, cy, r, color, duration, delay }: { cx: number; cy: number; r: number; color: string; duration: number; delay: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [t, duration, delay]);

  const animatedProps = useAnimatedProps(() => ({
    opacity: interpolate(t.value, [0, 1], [0, 1]),
  }));

  return <AnimatedCircle cx={cx} cy={cy} r={r} fill={color} animatedProps={animatedProps} />;
}

/**
 * Fondo del cliente ya logueado: líneas mayores/menores tipo plano de arquitecto
 * (cada 4ª línea más marcada, el resto casi invisible) en vez de una grilla pareja.
 * Las celdas con tinte dorado quedan cada una individual — ninguna pegada a otra,
 * ni de lado ni en diagonal. La mayoría es estática; una porción pequeña de celdas
 * y un puñado de chispas respiran muy despacio para darle vida sin distraer.
 */
export function BlueprintGrid({ W, H, dark }: { W: number; H: number; dark: boolean }) {
  const A = dark ? 1 : 0.75;

  const { minorV, minorH, majorV, majorH, staticCells, liveCells, twinkles, cellW, cellH } = useMemo(() => {
    const rng = makeRng(59);
    const cell = Math.min(W, H) / 10;
    const cols = Math.max(1, Math.round(W / cell));
    const rows = Math.max(1, Math.round(H / cell));
    const cellW = W / cols;
    const cellH = H / rows;

    const minorV: number[] = [];
    const majorV: number[] = [];
    for (let c = 0; c <= cols; c++) (c % 4 === 0 ? majorV : minorV).push(c * cellW);
    const minorH: number[] = [];
    const majorH: number[] = [];
    for (let r = 0; r <= rows; r++) (r % 4 === 0 ? majorH : minorH).push(r * cellH);

    // Marca las celdas ya teñidas para que ninguna vecina (ni de lado, ni en
    // diagonal) pueda teñirse también — cada una queda de verdad individual.
    const chosen: boolean[][] = Array.from({ length: cols }, () => Array(rows).fill(false));
    const hasChosenNeighbor = (c: number, r: number) => {
      for (let dc = -1; dc <= 1; dc++) {
        for (let dr = -1; dr <= 1; dr++) {
          if (dc === 0 && dr === 0) continue;
          const nc = c + dc;
          const nr = r + dr;
          if (nc >= 0 && nc < cols && nr >= 0 && nr < rows && chosen[nc][nr]) return true;
        }
      }
      return false;
    };

    const staticCells: { key: string; x: number; y: number; o: number }[] = [];
    const liveCells: { key: string; x: number; y: number; from: number; to: number; duration: number; delay: number }[] = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (rng() > 0.78 && !hasChosenNeighbor(c, r)) {
          chosen[c][r] = true;
          const x = c * cellW;
          const y = r * cellH;
          // 1 de cada ~4 celdas teñidas respira; el resto queda fija (rendimiento).
          if (rng() > 0.74) {
            liveCells.push({
              key: `${c}-${r}`,
              x,
              y,
              from: 0.06 * A,
              to: (0.22 + rng() * 0.16) * A,
              duration: 3200 + rng() * 3200,
              delay: rng() * 4000,
            });
          } else {
            staticCells.push({ key: `${c}-${r}`, x, y, o: (0.1 + rng() * 0.2) * A });
          }
        }
      }
    }

    // Un puñado de chispas doradas/champán que titilan muy despacio, dispersas.
    const twinkles = Array.from({ length: 7 }, (_, i) => ({
      key: `tw${i}`,
      cx: rng() * W,
      cy: rng() * H,
      r: 1.4 + rng() * 1.6,
      color: rng() > 0.7 ? champagne(0.9 * A) : gold(0.9 * A),
      duration: 2600 + rng() * 3400,
      delay: rng() * 4000,
    }));

    return { minorV, minorH, majorV, majorH, staticCells, liveCells, twinkles, cellW, cellH };
  }, [W, H, A]);

  return (
    <Svg width={W} height={H} style={StyleSheet.absoluteFill} pointerEvents="none">
      {staticCells.map((c) => (
        <Rect key={c.key} x={c.x} y={c.y} width={cellW} height={cellH} fill={gold(c.o)} />
      ))}
      {liveCells.map((c) => (
        <LiveCell key={c.key} x={c.x} y={c.y} w={cellW} h={cellH} from={c.from} to={c.to} duration={c.duration} delay={c.delay} />
      ))}
      {minorV.map((x, i) => (
        <Line key={`miv${i}`} x1={x} y1={0} x2={x} y2={H} stroke={gold(dark ? 0.035 : 0.03)} strokeWidth={1} />
      ))}
      {minorH.map((y, i) => (
        <Line key={`mih${i}`} x1={0} y1={y} x2={W} y2={y} stroke={gold(dark ? 0.035 : 0.03)} strokeWidth={1} />
      ))}
      {majorV.map((x, i) => (
        <Line key={`mav${i}`} x1={x} y1={0} x2={x} y2={H} stroke={gold(dark ? 0.11 : 0.08)} strokeWidth={1} />
      ))}
      {majorH.map((y, i) => (
        <Line key={`mah${i}`} x1={0} y1={y} x2={W} y2={y} stroke={gold(dark ? 0.11 : 0.08)} strokeWidth={1} />
      ))}
      {twinkles.map((tw) => (
        <Twinkle key={tw.key} cx={tw.cx} cy={tw.cy} r={tw.r} color={tw.color} duration={tw.duration} delay={tw.delay} />
      ))}
    </Svg>
  );
}
