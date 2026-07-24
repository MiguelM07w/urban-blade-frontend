import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from '../AppText';

// Gráficas simples basadas en Views (sin dependencias nativas), alineadas al tema.
// Principios: marcas finas con extremo redondeado (4px), separación de 2px entre
// segmentos apilados, valores etiquetados, ejes discretos, texto en tokens de texto.

export interface Segment {
  key: string;
  value: number;
  color: string;
}
export interface Bucket {
  label: string;
  segments: Segment[];
}

/** Barras verticales apiladas sobre cubetas de tiempo (día/semana/mes). */
export function VStackChart({
  buckets,
  height = 150,
  formatValue,
}: {
  buckets: Bucket[];
  height?: number;
  formatValue?: (n: number) => string;
}) {
  const theme = useTheme();
  const totals = buckets.map((b) => b.segments.reduce((s, x) => s + x.value, 0));
  const max = Math.max(1, ...totals);

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height, gap: theme.spacing.xs }}>
        {buckets.map((b, i) => {
          const total = totals[i];
          const barH = Math.round((total / max) * (height - 18)); // deja aire para el número
          return (
            <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height }}>
              <AppText variant="caption" muted numberOfLines={1} style={{ marginBottom: 2, fontSize: 9 }}>
                {total > 0 ? (formatValue ? formatValue(total) : total) : ''}
              </AppText>
              <View
                style={{
                  width: 24,
                  height: Math.max(total > 0 ? 6 : 0, barH),
                  borderTopLeftRadius: 4,
                  borderTopRightRadius: 4,
                  overflow: 'hidden',
                  gap: 2,
                }}
              >
                {b.segments
                  .filter((s) => s.value > 0)
                  .map((s) => (
                    <View key={s.key} style={{ flex: s.value, backgroundColor: s.color }} />
                  ))}
              </View>
            </View>
          );
        })}
      </View>
      {/* Baseline discreta */}
      <View style={{ height: 1, backgroundColor: theme.colors.border, marginTop: 2 }} />
      <View style={{ flexDirection: 'row', gap: theme.spacing.xs, marginTop: 6 }}>
        {buckets.map((b, i) => (
          <AppText key={i} variant="caption" muted align="center" numberOfLines={1} style={{ flex: 1, fontSize: 10 }}>
            {b.label}
          </AppText>
        ))}
      </View>
    </View>
  );
}

export interface HRow {
  label: string;
  value: number;
  color: string;
}

/** Barras horizontales para comparar magnitudes (ranking, distribución, ingresos). */
export function HBarChart({
  rows,
  formatValue,
}: {
  rows: HRow[];
  formatValue?: (n: number) => string;
}) {
  const theme = useTheme();
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <View style={{ gap: theme.spacing.sm }}>
      {rows.map((r) => (
        <View key={r.label} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
          <AppText variant="caption" muted style={{ width: 88 }} numberOfLines={1}>
            {r.label}
          </AppText>
          <View style={{ flex: 1, height: 12, borderRadius: 6, backgroundColor: theme.colors.surfaceAlt, overflow: 'hidden' }}>
            <View
              style={{
                width: `${(r.value / max) * 100}%`,
                height: '100%',
                borderRadius: 6,
                backgroundColor: r.color,
              }}
            />
          </View>
          <AppText variant="caption" weight="semibold" numberOfLines={1} style={{ minWidth: 48, textAlign: 'right' }}>
            {formatValue ? formatValue(r.value) : r.value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

/** Leyenda: cuadro de color + etiqueta (+ valor opcional). Nunca color solo. */
export function ChartLegend({ items }: { items: Array<{ label: string; color: string; value?: number }> }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md, marginTop: theme.spacing.md }}>
      {items.map((it) => (
        <View key={it.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: it.color }} />
          <AppText variant="caption" muted>
            {it.label}
            {it.value !== undefined ? ` · ${it.value}` : ''}
          </AppText>
        </View>
      ))}
    </View>
  );
}
