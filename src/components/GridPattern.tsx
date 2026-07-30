import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

function makeRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const gold = (a: number) => `rgba(199,154,59,${a})`;

/**
 * Cuadrícula de líneas finas, 100% estática (sin Reanimated, sin animación) — los
 * orbes animados de antes eran la causa de la lentitud, así que aquí no hay nada
 * que cambie por frame. Un puñado de celdas, elegidas sin ningún patrón aparente
 * (PRNG determinista, no cada N-ésima celda) y nunca dos pegadas entre sí (ni de
 * lado ni en diagonal), llevan un tinte dorado translúcido — elegante y espaciado,
 * no un bloque de celdas juntas.
 */
export function GridPattern({ W, H, dark }: { W: number; H: number; dark: boolean }) {
  const A = dark ? 1 : 0.75;

  const { vLines, hLines, tintedCells, cellW, cellH } = useMemo(() => {
    const rng = makeRng(23);
    const cell = Math.min(W, H) / 12;
    const cols = Math.max(1, Math.round(W / cell));
    const rows = Math.max(1, Math.round(H / cell));
    const cellW = W / cols;
    const cellH = H / rows;

    const vLines = Array.from({ length: cols + 1 }, (_, c) => c * cellW);
    const hLines = Array.from({ length: rows + 1 }, (_, r) => r * cellH);

    // Marca las celdas ya teñidas para que ninguna vecina (ni de lado, ni en
    // diagonal) pueda teñirse también — así cada una queda de verdad individual.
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

    const tintedCells: { key: string; x: number; y: number; o: number }[] = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (rng() > 0.8 && !hasChosenNeighbor(c, r)) {
          chosen[c][r] = true;
          tintedCells.push({ key: `${c}-${r}`, x: c * cellW, y: r * cellH, o: (0.12 + rng() * 0.16) * A });
        }
      }
    }
    return { vLines, hLines, tintedCells, cellW, cellH };
  }, [W, H, A]);

  return (
    <Svg width={W} height={H} style={StyleSheet.absoluteFill} pointerEvents="none">
      {tintedCells.map((c) => (
        <Rect key={c.key} x={c.x} y={c.y} width={cellW} height={cellH} fill={gold(c.o)} />
      ))}
      {vLines.map((x, i) => (
        <Line key={`v${i}`} x1={x} y1={0} x2={x} y2={H} stroke={gold(dark ? 0.09 : 0.07)} strokeWidth={1} />
      ))}
      {hLines.map((y, i) => (
        <Line key={`h${i}`} x1={0} y1={y} x2={W} y2={y} stroke={gold(dark ? 0.09 : 0.07)} strokeWidth={1} />
      ))}
    </Svg>
  );
}
