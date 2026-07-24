import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components';
import { useTheme } from '@/theme';

type Period = 'Mañana' | 'Tarde' | 'Noche';
const PERIODS: Period[] = ['Mañana', 'Tarde', 'Noche'];

function periodOf(slot: string): Period {
  const h = Number(slot.split(':')[0]);
  if (h < 12) return 'Mañana';
  if (h < 18) return 'Tarde';
  return 'Noche';
}

interface Props {
  slots: string[];
  selected?: string;
  onSelect: (slot: string) => void;
}

/**
 * Horarios organizados en franjas seleccionables (Mañana/Tarde/Noche): solo se
 * muestran las franjas con cupo, y se filtra a una a la vez para no saturar la
 * pantalla con una pared de horas.
 */
export function TimeSlotBoard({ slots, selected, onSelect }: Props) {
  const theme = useTheme();

  const groups = useMemo(() => {
    const map: Record<Period, string[]> = { Mañana: [], Tarde: [], Noche: [] };
    slots.forEach((s) => map[periodOf(s)].push(s));
    return map;
  }, [slots]);

  const availablePeriods = useMemo(() => PERIODS.filter((p) => groups[p].length > 0), [groups]);
  const [activePeriod, setActivePeriod] = useState<Period | undefined>(availablePeriods[0]);

  // Al cambiar de día cambian los horarios: si la franja activa se quedó sin cupo,
  // salta a la primera que sí tenga.
  useEffect(() => {
    setActivePeriod((cur) => (cur && groups[cur].length > 0 ? cur : availablePeriods[0]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slots]);

  if (availablePeriods.length === 0) return null;
  const active = activePeriod ?? availablePeriods[0];

  return (
    <View>
      {/* Selector de franja */}
      <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
        {availablePeriods.map((p) => {
          const on = p === active;
          return (
            <Pressable
              key={p}
              onPress={() => setActivePeriod(p)}
              style={{
                flex: 1,
                paddingVertical: theme.spacing.sm,
                borderRadius: theme.radius.md,
                alignItems: 'center',
                backgroundColor: on ? theme.colors.primary : theme.colors.surfaceAlt,
              }}
            >
              <AppText variant="label" color={on ? theme.colors.onPrimary : theme.colors.text}>
                {p}
              </AppText>
              <AppText
                variant="caption"
                color={on ? theme.colors.onPrimary : theme.colors.textMuted}
                style={{ fontSize: 9, marginTop: 1 }}
              >
                {groups[p].length} {groups[p].length === 1 ? 'hora' : 'horas'}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {/* Horarios de la franja activa */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
        {groups[active].map((slot) => {
          const isSel = slot === selected;
          return (
            <Pressable
              key={slot}
              onPress={() => onSelect(slot)}
              style={{
                paddingVertical: theme.spacing.sm,
                paddingHorizontal: theme.spacing.lg,
                borderRadius: theme.radius.md,
                borderWidth: 1.5,
                borderColor: isSel ? theme.colors.primary : theme.colors.border,
                backgroundColor: isSel ? theme.colors.primarySoft : theme.colors.surface,
              }}
            >
              <AppText color={isSel ? theme.colors.primary : theme.colors.text} weight={isSel ? 'semibold' : undefined}>
                {slot}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
