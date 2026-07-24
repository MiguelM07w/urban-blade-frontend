import React from 'react';
import { Switch, TextInput, View } from 'react-native';
import { AppText, Card } from '@/components';
import { useTheme } from '@/theme';
import { DAY_LABELS } from '@/lib/days';
import type { DayOfWeek, ScheduleItemDto } from '@/types';

const DAY_ORDER: DayOfWeek[] = [
  'lunes',
  'martes',
  'miercoles',
  'jueves',
  'viernes',
  'sabado',
  'domingo',
];

/** Valida "HH:mm" (00:00–23:59). */
export function isValidTime(v: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(v.trim());
}

/**
 * Valida el horario completo. Devuelve un mensaje de error o null si todo está bien.
 * Reglas: horas HH:mm válidas, inicio < fin, y el descanso debe caer dentro de la jornada
 * (inicio < descanso.inicio < descanso.fin < fin) sin solaparse.
 */
export function scheduleError(value: ScheduleItemDto[]): string | null {
  for (const day of DAY_ORDER) {
    const fr = value.filter((s) => s.dayOfWeek === day);
    for (const f of fr) {
      if (!isValidTime(f.startTime) || !isValidTime(f.endTime)) {
        return `En ${DAY_LABELS[day]}, usa el formato HH:mm (p. ej. 09:00).`;
      }
      if (f.startTime >= f.endTime) {
        return `En ${DAY_LABELS[day]}, la hora de fin debe ser mayor que la de inicio.`;
      }
    }
    // Si hay descanso (2 tramos), el hueco debe ser real: tramo1.fin < tramo2.inicio.
    if (fr.length >= 2 && fr[0].endTime >= fr[1].startTime) {
      return `En ${DAY_LABELS[day]}, revisa el descanso: debe quedar un hueco entre los dos tramos.`;
    }
  }
  return null;
}

function TimeField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const theme = useTheme();
  const ok = isValidTime(value);
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder="09:00"
      placeholderTextColor={theme.colors.textMuted}
      maxLength={5}
      keyboardType="numbers-and-punctuation"
      style={{
        borderWidth: 1.5,
        borderColor: ok ? theme.colors.border : theme.colors.danger,
        borderRadius: theme.radius.sm,
        paddingVertical: 8,
        paddingHorizontal: theme.spacing.md,
        textAlign: 'center',
        color: theme.colors.text,
        fontFamily: theme.fonts.body,
        backgroundColor: theme.colors.surface,
      }}
    />
  );
}

interface Props {
  value: ScheduleItemDto[];
  onChange: (next: ScheduleItemDto[]) => void;
}

/**
 * Editor de horario del barbero. Por día: se activa, se define Inicio–Fin y, opcionalmente,
 * un Descanso (1 hora por defecto, 13:00–14:00). El descanso se guarda como el HUECO entre
 * dos tramos, y así el agendamiento del cliente NO ofrece esa hora. Funciona desde cero.
 */
export function ScheduleEditor({ value, onChange }: Props) {
  const theme = useTheme();

  const franjasOf = (day: DayOfWeek) => value.filter((s) => s.dayOfWeek === day);

  const setDay = (day: DayOfWeek, franjas: ScheduleItemDto[]) => {
    onChange(
      DAY_ORDER.flatMap((d) => (d === day ? franjas : value.filter((s) => s.dayOfWeek === d))),
    );
  };

  const mk = (day: DayOfWeek, startTime: string, endTime: string): ScheduleItemDto => ({
    dayOfWeek: day,
    startTime,
    endTime,
    isAvailable: true,
  });

  return (
    <Card padded={false} style={{ overflow: 'hidden' }}>
      {DAY_ORDER.map((day, di) => {
        const fr = franjasOf(day);
        const active = fr.length > 0;
        const hasBreak = fr.length >= 2;
        const f0 = fr[0];
        const f1 = fr[1];
        const workStart = f0?.startTime ?? '09:00';
        const workEnd = (hasBreak ? f1?.endTime : f0?.endTime) ?? '19:00';
        const breakStart = f0?.endTime ?? '13:00';
        const breakEnd = f1?.startTime ?? '14:00';
        const last = di === DAY_ORDER.length - 1;

        const toggleDay = () => (active ? setDay(day, []) : setDay(day, [mk(day, '09:00', '19:00')]));
        const toggleBreak = () =>
          hasBreak
            ? setDay(day, [mk(day, workStart, workEnd)])
            : setDay(day, [mk(day, workStart, '13:00'), mk(day, '14:00', workEnd)]);
        const setWorkStart = (v: string) =>
          setDay(day, hasBreak ? [mk(day, v, breakStart), f1] : [mk(day, v, workEnd)]);
        const setWorkEnd = (v: string) =>
          setDay(day, hasBreak ? [f0, mk(day, breakEnd, v)] : [mk(day, workStart, v)]);
        const setBreakStart = (v: string) => setDay(day, [mk(day, workStart, v), f1]);
        const setBreakEnd = (v: string) => setDay(day, [f0, mk(day, v, workEnd)]);

        return (
          <View
            key={day}
            style={{
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.md,
              borderBottomWidth: last ? 0 : 1,
              borderBottomColor: theme.colors.border,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <AppText weight="semibold" color={active ? theme.colors.text : theme.colors.textMuted}>
                {DAY_LABELS[day]}
              </AppText>
              <Switch
                value={active}
                onValueChange={toggleDay}
                trackColor={{ true: theme.colors.primary, false: theme.colors.surfaceAlt }}
                thumbColor={theme.colors.surface}
              />
            </View>

            {active ? (
              <View style={{ marginTop: theme.spacing.sm, gap: theme.spacing.sm }}>
                {/* Jornada */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                  <AppText variant="caption" muted style={{ width: 54 }}>
                    Jornada
                  </AppText>
                  <View style={{ flex: 1 }}>
                    <TimeField value={workStart} onChange={setWorkStart} />
                  </View>
                  <AppText muted>–</AppText>
                  <View style={{ flex: 1 }}>
                    <TimeField value={workEnd} onChange={setWorkEnd} />
                  </View>
                </View>

                {/* Descanso */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <AppText variant="caption" muted>
                    Descanso
                  </AppText>
                  <Switch
                    value={hasBreak}
                    onValueChange={toggleBreak}
                    trackColor={{ true: theme.colors.primary, false: theme.colors.surfaceAlt }}
                    thumbColor={theme.colors.surface}
                  />
                </View>
                {hasBreak ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
                    <AppText variant="caption" muted style={{ width: 54 }}>
                      De
                    </AppText>
                    <View style={{ flex: 1 }}>
                      <TimeField value={breakStart} onChange={setBreakStart} />
                    </View>
                    <AppText muted>–</AppText>
                    <View style={{ flex: 1 }}>
                      <TimeField value={breakEnd} onChange={setBreakEnd} />
                    </View>
                  </View>
                ) : null}
              </View>
            ) : (
              <AppText variant="caption" muted style={{ marginTop: 4 }}>
                Descanso (día libre)
              </AppText>
            )}
          </View>
        );
      })}
    </Card>
  );
}
