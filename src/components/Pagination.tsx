import React from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

const DOT = '…';

/** Lista de páginas a mostrar: todas si son pocas, si no primera/última + vecinas de
 * la actual, con "…" en los huecos (1 2 3 … 8 9 10, nunca una fila interminable). */
function getPageList(current: number, total: number): (number | typeof DOT)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const keep = new Set<number>([1, 2, total - 1, total, current - 1, current, current + 1]);
  const sorted = [...keep].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | typeof DOT)[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) result.push(DOT);
    result.push(p);
    prev = p;
  }
  return result;
}

/** Igual que `getPageList`, pero con un tope duro de elementos visibles (números +
 * "…"), para listas con muchas páginas donde no queremos que la fila crezca tanto. */
function getBoundedPageList(current: number, total: number, maxVisible: number): (number | typeof DOT)[] {
  if (total <= maxVisible) return Array.from({ length: total }, (_, i) => i + 1);

  // Cupo para el bloque central (sin contar primera/última página ni los 2 "…").
  const windowSize = Math.max(1, maxVisible - 4);
  const half = Math.floor((windowSize - 1) / 2);
  let start = current - half;
  let end = start + windowSize - 1;

  if (start < 2) {
    end += 2 - start;
    start = 2;
  }
  if (end > total - 1) {
    start -= end - (total - 1);
    end = total - 1;
  }
  start = Math.max(2, start);

  const result: (number | typeof DOT)[] = [1];
  if (start > 2) result.push(DOT);
  for (let p = start; p <= end; p++) result.push(p);
  if (end < total - 1) result.push(DOT);
  result.push(total);
  return result;
}

interface Props {
  /** Página actual, 1-indexada. */
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  /** Si se conocen, muestra "Mostrando X–Y de Z" arriba de los números. */
  totalItems?: number;
  pageSize?: number;
  /** Tope de elementos visibles (números + "…"). Sin esto, se comporta como antes. */
  maxVisible?: number;
}

/**
 * Paginación con acento dorado de marca: la página activa es una píldora con el
 * degradado dorado (misma sombra que los botones primarios), el resto son píldoras
 * neutras, y las flechas prev/next se apagan en los extremos en vez de desaparecer.
 */
export function Pagination({ page, totalPages, onChange, totalItems, pageSize, maxVisible }: Props) {
  const theme = useTheme();
  if (totalPages <= 1) return null;

  const pages = maxVisible ? getBoundedPageList(page, totalPages, maxVisible) : getPageList(page, totalPages);
  const canPrev = page > 1;
  const canNext = page < totalPages;
  const rangeStart = totalItems != null && pageSize ? (page - 1) * pageSize + 1 : null;
  const rangeEnd = totalItems != null && pageSize ? Math.min(page * pageSize, totalItems) : null;

  const navBtnStyle = (enabled: boolean) => ({
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: theme.colors.surfaceAlt,
    opacity: enabled ? 1 : 0.35,
  });

  return (
    <View style={{ alignItems: 'center', marginTop: theme.spacing.lg }}>
      {rangeStart != null && rangeEnd != null ? (
        <AppText variant="caption" muted style={{ marginBottom: theme.spacing.sm }}>
          Mostrando {rangeStart}–{rangeEnd} de {totalItems}
        </AppText>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Pressable disabled={!canPrev} onPress={() => onChange(page - 1)} style={navBtnStyle(canPrev)}>
          <Icon name="chevronBack" size={16} color={theme.colors.text} />
        </Pressable>

        {pages.map((p, i) =>
          p === DOT ? (
            <AppText key={`dot${i}`} variant="caption" muted style={{ paddingHorizontal: 3 }}>
              {DOT}
            </AppText>
          ) : p === page ? (
            <View key={p} style={{ borderRadius: 17, overflow: 'hidden', ...theme.shadow.gold }}>
              <LinearGradient
                colors={theme.gradients.gold}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center' }}
              >
                <AppText weight="bold" color={theme.colors.onPrimary} style={{ fontSize: 13 }}>
                  {p}
                </AppText>
              </LinearGradient>
            </View>
          ) : (
            <Pressable
              key={p}
              onPress={() => onChange(p)}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.colors.surfaceAlt,
              }}
            >
              <AppText variant="caption" weight="semibold">
                {p}
              </AppText>
            </Pressable>
          ),
        )}

        <Pressable disabled={!canNext} onPress={() => onChange(page + 1)} style={navBtnStyle(canNext)}>
          <Icon name="chevronRight" size={16} color={theme.colors.text} />
        </Pressable>
      </View>
    </View>
  );
}
