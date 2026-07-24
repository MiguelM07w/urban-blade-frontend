import React, { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { formatLongDate, parseApiDate, toApiDate } from '@/lib/format';

const MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];
const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']; // semana inicia en lunes

const dayOnly = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

interface Props {
  label?: string;
  value: string; // "YYYY-MM-DD" o ""
  onChange: (v: string) => void;
  placeholder?: string;
  /** Fecha mínima seleccionable ("YYYY-MM-DD"). Días anteriores quedan deshabilitados. */
  minDate?: string;
}

/** Campo de fecha con calendario emergente (sin dependencias nativas). Devuelve "YYYY-MM-DD". */
export function DateField({ label, value, onChange, placeholder = 'Selecciona una fecha', minDate }: Props) {
  const theme = useTheme();
  const { colors, spacing, radius } = theme;
  const [open, setOpen] = useState(false);

  const selected = value ? parseApiDate(value) : undefined;
  const [view, setView] = useState(() => {
    const base = selected ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const min = minDate ? dayOnly(parseApiDate(minDate)) : undefined;

  const y = view.getFullYear();
  const m = view.getMonth();
  const startOffset = (new Date(y, m, 1).getDay() + 6) % 7; // lunes primero
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const disabled = (d: number) => (min ? dayOnly(new Date(y, m, d)) < min : false);
  const isSelected = (d: number) =>
    !!selected &&
    selected.getFullYear() === y &&
    selected.getMonth() === m &&
    selected.getDate() === d;

  const pick = (d: number) => {
    if (disabled(d)) return;
    onChange(toApiDate(new Date(y, m, d)));
    setOpen(false);
  };

  return (
    <View style={{ marginBottom: spacing.md }}>
      {label ? (
        <AppText variant="label" muted style={{ marginBottom: spacing.xs }}>
          {label}
        </AppText>
      ) : null}
      <Pressable
        onPress={() => setOpen(true)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          borderWidth: 1.5,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          borderRadius: radius.md,
          paddingHorizontal: spacing.md,
          minHeight: 52,
        }}
      >
        <Icon name="calendar" size={18} color={value ? colors.primary : colors.textMuted} />
        <AppText style={{ flex: 1 }} color={value ? colors.text : colors.textMuted}>
          {value ? formatLongDate(value) : placeholder}
        </AppText>
        <Icon name="chevronRight" size={16} color={colors.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: spacing.lg }}
          onPress={() => setOpen(false)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border }}
          >
            {/* Encabezado: mes/año + navegación */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md }}>
              <Pressable hitSlop={8} onPress={() => setView(new Date(y, m - 1, 1))} style={navBtn(colors)}>
                <Icon name="chevronBack" size={18} color={colors.text} />
              </Pressable>
              <AppText variant="subtitle">
                {MONTHS[m]} {y}
              </AppText>
              <Pressable hitSlop={8} onPress={() => setView(new Date(y, m + 1, 1))} style={navBtn(colors)}>
                <Icon name="chevronRight" size={18} color={colors.text} />
              </Pressable>
            </View>

            {/* Cabecera de días de la semana */}
            <View style={{ flexDirection: 'row' }}>
              {WEEKDAYS.map((w) => (
                <View key={w} style={{ width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 }}>
                  <AppText variant="caption" muted>
                    {w}
                  </AppText>
                </View>
              ))}
            </View>

            {/* Cuadrícula de días */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {cells.map((d, i) => {
                if (d === null) return <View key={`b${i}`} style={{ width: `${100 / 7}%`, aspectRatio: 1 }} />;
                const sel = isSelected(d);
                const dis = disabled(d);
                return (
                  <View key={d} style={{ width: `${100 / 7}%`, aspectRatio: 1, padding: 3 }}>
                    <Pressable
                      onPress={() => pick(d)}
                      disabled={dis}
                      style={{
                        flex: 1,
                        borderRadius: radius.sm,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: sel ? colors.primary : 'transparent',
                        opacity: dis ? 0.3 : 1,
                      }}
                    >
                      <AppText color={sel ? colors.onPrimary : colors.text} weight={sel ? 'bold' : undefined}>
                        {d}
                      </AppText>
                    </Pressable>
                  </View>
                );
              })}
            </View>

            <Pressable onPress={() => setOpen(false)} style={{ marginTop: spacing.md, alignSelf: 'center' }} hitSlop={8}>
              <AppText color={colors.primary} weight="semibold">
                Cerrar
              </AppText>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const navBtn = (colors: { surfaceAlt: string }) => ({
  width: 36,
  height: 36,
  borderRadius: 18,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  backgroundColor: colors.surfaceAlt,
});
