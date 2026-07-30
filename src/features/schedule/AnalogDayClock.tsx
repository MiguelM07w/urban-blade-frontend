import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { AppText, Icon } from '@/components';
import { useTheme } from '@/theme';
import { isToday, nowMinutesLocal } from '@/lib/format';
import type { DayAvailability } from '@/types';

const SIZE = 280;
const CENTER = SIZE / 2;
const OUTER_R = 100;
const RING = 24;
const INNER_R = OUTER_R - RING;
const NUMERAL_R = OUTER_R + 22;
const HAND_R = OUTER_R - 4;
const HUB_R = 15;
const HOLD_MS = 2200; // cuánto se queda visible la manecilla tras soltar, antes de desvanecerse

type SlotStatus = 'libre' | 'cita' | 'descanso' | 'pasado';

const STATUS_LABEL: Record<SlotStatus, string> = {
  libre: 'Libre',
  cita: 'Ocupado',
  descanso: 'Descanso',
  pasado: 'Ya pasó',
};

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function toHHMM12(mins: number): string {
  const clamped = Math.max(0, Math.round(mins));
  const h24 = Math.floor(clamped / 60) % 24;
  const m = clamped % 60;
  const period = h24 < 12 ? 'AM' : 'PM';
  return `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg % 360) - 90) * (Math.PI / 180);
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeDonutArc(cx: number, cy: number, innerR: number, outerR: number, startAngle: number, endAngle: number) {
  const a0 = polarToCartesian(cx, cy, outerR, startAngle);
  const a1 = polarToCartesian(cx, cy, outerR, endAngle);
  const b1 = polarToCartesian(cx, cy, innerR, endAngle);
  const b0 = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return [
    `M ${a0.x} ${a0.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${a1.x} ${a1.y}`,
    `L ${b1.x} ${b1.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${b0.x} ${b0.y}`,
    'Z',
  ].join(' ');
}

// Posición sobre la esfera de 12h (0-720 min); reutiliza cada número dos veces al
// día (am/pm), pero una jornada normal (<=12h, sin cruzar medianoche) solo ocupa
// una vuelta, así que nunca hay ambigüedad real dentro del rango trabajado.
function angleForMinuteOfDay(min: number) {
  const m = ((min % 720) + 720) % 720;
  return (m / 720) * 360;
}

// Normaliza un rango [startMin,endMin) (minutos absolutos del día) a un arco
// horario [startAngle,endAngle] sobre la esfera (endAngle puede pasar de 360).
function arcAngles(startMin: number, endMin: number) {
  const startAngle = angleForMinuteOfDay(startMin);
  const rawEnd = angleForMinuteOfDay(endMin);
  const endAngle = rawEnd <= startAngle ? rawEnd + 360 : rawEnd;
  return { startAngle, endAngle };
}

// Si el número cae dentro de la jornada (en su hora am o pm) se resalta; si no,
// queda apagado. El am/pm en sí NO se distingue por número — se distingue con el
// tramo de dos tonos del anillo (ver `splitWorkArcByMeridiem`), que es inequívoco.
function isHourActive(clockNum: number, bounds: { start: number; end: number } | null): boolean {
  if (!bounds) return false;
  const h12 = clockNum % 12;
  const amMin = h12 * 60;
  const pmMin = (h12 + 12) * 60;
  const inRange = (m: number) => m >= bounds.start && m <= bounds.end;
  return inRange(amMin) || inRange(pmMin);
}

// Divide la jornada en su tramo de mañana (antes de las 12:00) y su tramo de
// tarde/noche (después) — una jornada normal cruza el mediodía a lo sumo una vez,
// así que basta partir en ese punto para que el anillo muestre, sin texto, cuál
// parte es am y cuál es pm.
function splitWorkArcByMeridiem(bounds: { start: number; end: number }) {
  const NOON = 720;
  const am = bounds.start < NOON ? { start: bounds.start, end: Math.min(bounds.end, NOON) } : null;
  const pm = bounds.end > NOON ? { start: Math.max(bounds.start, NOON), end: bounds.end } : null;
  return { am, pm };
}

interface Props {
  availability?: DayAvailability;
  loading?: boolean;
  /** "YYYY-MM-DD" del día mostrado — si es hoy, se apagan las horas que ya pasaron. */
  date?: string;
  /**
   * Si es false, la manecilla no se puede arrastrar — solo los botones de subir/bajar
   * mueven el lector. Úsalo dentro de un ScrollView (p. ej. el walk-in de barbero/admin),
   * donde arrastrar sobre el reloj compite con el gesto de scroll. Default: true.
   */
  draggable?: boolean;
}

/**
 * "Reloj" del día en formato analógico: esfera de 12h con arcos de ocupado/descanso
 * a escala real, el tramo de jornada pintado en dos tonos (claro=mañana, dorado
 * intenso=tarde/noche, con íconos ☀/🌙 en la leyenda) para distinguir am de pm sin
 * depender de texto, y una manecilla que se puede arrastrar (solo lectura, no
 * selecciona nada) para leer la hora exacta bajo el dedo en un lector fijo.
 */
export function AnalogDayClock({ availability, loading, date, draggable = true }: Props) {
  const theme = useTheme();

  // Si el día mostrado es hoy, todo lo anterior a la hora actual ya no se puede
  // agendar — se pinta distinto (gris "pasado") tanto en el anillo como al arrastrar.
  const pastCutoff = useMemo(() => (date && isToday(date) ? nowMinutesLocal() : null), [date]);
  const pastCutoffRef = useRef(pastCutoff);
  pastCutoffRef.current = pastCutoff;

  const bounds = useMemo(() => {
    const wh = availability?.workingHours ?? [];
    if (wh.length === 0) return null;
    const start = Math.min(...wh.map((r) => toMinutes(r.start)));
    const end = Math.max(...wh.map((r) => toMinutes(r.end)));
    return { start, end };
  }, [availability]);

  const busy = availability?.busy ?? [];

  const boundsRef = useRef(bounds);
  boundsRef.current = bounds;
  const busyRef = useRef(busy);
  busyRef.current = busy;
  const originRef = useRef({ x: 0, y: 0 });
  const wrapperRef = useRef<View>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [scrub, setScrub] = useState<{ fraction: number; minutes: number; status: SlotStatus } | null>(null);
  const readoutAnim = useRef(new Animated.Value(0)).current;

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearHideTimer, [clearHideTimer]);

  const statusAt = useCallback((absMinutes: number): SlotStatus => {
    const hit = busyRef.current.find((b) => absMinutes >= toMinutes(b.start) && absMinutes < toMinutes(b.end));
    if (hit) return hit.type;
    const cutoff = pastCutoffRef.current;
    if (cutoff != null && absMinutes < cutoff) return 'pasado';
    return 'libre';
  }, []);

  const updateScrub = useCallback(
    (localX: number, localY: number) => {
      const b = boundsRef.current;
      if (!b) return;
      const span = b.end - b.start;
      if (span <= 0) return;
      const dx = localX - CENTER;
      const dy = localY - CENTER;
      const rawAngle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      const angleDeg = ((rawAngle % 360) + 360) % 360;
      const totalSpanAngle = (span / 720) * 360;
      const startAngle = angleForMinuteOfDay(b.start);
      const delta = ((angleDeg - startAngle) % 360 + 360) % 360;
      let fraction: number;
      if (delta <= totalSpanAngle) {
        fraction = delta / totalSpanAngle;
      } else {
        const distToEnd = delta - totalSpanAngle;
        const distWrapToStart = 360 - delta;
        fraction = distToEnd <= distWrapToStart ? 1 : 0;
      }
      const absMinute = b.start + fraction * span;
      setScrub({ fraction, minutes: absMinute, status: statusAt(absMinute) });
    },
    [statusAt],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !!boundsRef.current,
        onMoveShouldSetPanResponder: () => !!boundsRef.current,
        onPanResponderGrant: (evt: GestureResponderEvent) => {
          clearHideTimer();
          const { pageX, pageY } = evt.nativeEvent;
          wrapperRef.current?.measure((_x, _y, _w, _h, wPageX, wPageY) => {
            originRef.current = { x: wPageX, y: wPageY };
            updateScrub(pageX - wPageX, pageY - wPageY);
          });
          Animated.spring(readoutAnim, { toValue: 1, useNativeDriver: true, speed: 22, bounciness: 6 }).start();
        },
        onPanResponderMove: (evt: GestureResponderEvent) => {
          const { pageX, pageY } = evt.nativeEvent;
          updateScrub(pageX - originRef.current.x, pageY - originRef.current.y);
        },
        // Al soltar, la manecilla y el lector se quedan fijos en la última posición
        // tocada — no desaparecen de inmediato — y recién después de un momento se
        // desvanecen solos, para dar tiempo a leer la hora sin seguir tocando.
        onPanResponderRelease: () => {
          clearHideTimer();
          hideTimerRef.current = setTimeout(() => {
            Animated.timing(readoutAnim, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => setScrub(null));
          }, HOLD_MS);
        },
        onPanResponderTerminate: () => {
          clearHideTimer();
          hideTimerRef.current = setTimeout(() => {
            Animated.timing(readoutAnim, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => setScrub(null));
          }, HOLD_MS);
        },
      }),
    [updateScrub, readoutAnim, clearHideTimer],
  );

  if (loading) {
    return (
      <View
        style={{ width: SIZE + 20, height: SIZE + 20, borderRadius: (SIZE + 20) / 2, backgroundColor: theme.colors.surfaceAlt, alignSelf: 'center' }}
      />
    );
  }

  if (!bounds) {
    return (
      <View
        style={{
          width: SIZE + 20,
          height: SIZE + 20,
          borderRadius: (SIZE + 20) / 2,
          backgroundColor: theme.colors.surfaceAlt,
          alignItems: 'center',
          justifyContent: 'center',
          alignSelf: 'center',
        }}
      >
        <AppText variant="caption" muted style={{ textAlign: 'center', paddingHorizontal: theme.spacing.lg }}>
          El barbero no trabaja este día
        </AppText>
      </View>
    );
  }

  const { am: amArc, pm: pmArc } = splitWorkArcByMeridiem(bounds);
  const { startAngle: workStart, endAngle: workEnd } = arcAngles(bounds.start, bounds.end);
  const statusColor: Record<SlotStatus, string> = {
    libre: theme.colors.success,
    cita: theme.colors.danger,
    descanso: theme.colors.textMuted,
    pasado: theme.colors.textMuted,
  };

  // Tramo ya transcurrido dentro de la jornada (solo si el día mostrado es hoy).
  // Se dibuja ANTES de los bloques ocupado/descanso para que esos conserven su
  // propio color encima; solo el tiempo libre-y-pasado queda apagado en gris.
  const pastEnd = pastCutoff != null ? Math.min(pastCutoff, bounds.end) : null;
  const pastArc = pastEnd != null && pastEnd > bounds.start ? arcAngles(bounds.start, pastEnd) : null;

  const handAngle = scrub ? workStart + scrub.fraction * (workEnd - workStart) : null;
  const handTip = handAngle != null ? polarToCartesian(CENTER, CENTER, HAND_R, handAngle) : null;

  return (
    <View>
      {/* Placa elevada: le da profundidad de "reloj sobre vitrina" y hace que la
          sombra dorada se recorte en círculo en vez de en un cuadrado. */}
      <View
        style={{
          width: SIZE + 20,
          height: SIZE + 20,
          borderRadius: (SIZE + 20) / 2,
          backgroundColor: theme.colors.surface,
          alignSelf: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          ...theme.shadow.card,
        }}
      >
        <View ref={wrapperRef} style={{ width: SIZE, height: SIZE }} {...(draggable ? panResponder.panHandlers : {})}>
          <Svg width={SIZE} height={SIZE}>
            {/* Esfera base (fuera de jornada) */}
            <Circle cx={CENTER} cy={CENTER} r={(OUTER_R + INNER_R) / 2} stroke={theme.colors.surfaceAlt} strokeWidth={RING} fill="none" />

            {/* Arco de jornada (libre por defecto), en dos tonos: claro = mañana, dorado
                intenso = tarde/noche — así se distingue am de pm sin usar texto. */}
            {amArc
              ? (() => {
                  const a = arcAngles(amArc.start, amArc.end);
                  return (
                    <Path
                      d={describeDonutArc(CENTER, CENTER, INNER_R, OUTER_R, a.startAngle, a.endAngle)}
                      fill={theme.colors.primary}
                      opacity={0.14}
                    />
                  );
                })()
              : null}
            {pmArc
              ? (() => {
                  const a = arcAngles(pmArc.start, pmArc.end);
                  return (
                    <Path
                      d={describeDonutArc(CENTER, CENTER, INNER_R, OUTER_R, a.startAngle, a.endAngle)}
                      fill={theme.colors.primary}
                      opacity={0.3}
                    />
                  );
                })()
              : null}

            {/* Tramo ya pasado (hoy): apagado en gris, se dibuja debajo de ocupado/descanso */}
            {pastArc ? (
              <Path
                d={describeDonutArc(CENTER, CENTER, INNER_R, OUTER_R, pastArc.startAngle, pastArc.endAngle)}
                fill={theme.colors.textMuted}
                opacity={0.4}
              />
            ) : null}

            {/* Bloques ocupado/descanso */}
            {busy.map((b, i) => {
              const s = Math.max(toMinutes(b.start), bounds.start);
              const e = Math.min(toMinutes(b.end), bounds.end);
              if (e <= s) return null;
              const { startAngle, endAngle } = arcAngles(s, e);
              const isBreak = b.type === 'descanso';
              return (
                <Path
                  key={i}
                  d={describeDonutArc(CENTER, CENTER, INNER_R, OUTER_R, startAngle, endAngle)}
                  fill={isBreak ? theme.colors.textMuted : theme.colors.danger}
                  opacity={isBreak ? 0.35 : 0.6}
                />
              );
            })}

            {/* Bisel dorado: borde exterior tipo esfera de reloj de lujo */}
            <Circle cx={CENTER} cy={CENTER} r={OUTER_R + 4} stroke={theme.colors.primary} strokeWidth={1.5} fill="none" opacity={0.55} />

            {/* Marcas de minuto (textura fina, cada 6°, salvo donde ya hay marca de hora) */}
            {Array.from({ length: 60 }, (_, i) => i)
              .filter((i) => i % 5 !== 0)
              .map((i) => {
                const angle = i * 6;
                const o = polarToCartesian(CENTER, CENTER, OUTER_R - 2, angle);
                const inn = polarToCartesian(CENTER, CENTER, OUTER_R - 6, angle);
                return <Line key={`m${i}`} x1={o.x} y1={o.y} x2={inn.x} y2={inn.y} stroke={theme.colors.border} strokeWidth={1} opacity={0.5} />;
              })}

            {/* Marcas y números de hora */}
            {Array.from({ length: 12 }, (_, i) => i + 1).map((c) => {
              const angle = (c % 12) * 30;
              const tickOuter = polarToCartesian(CENTER, CENTER, OUTER_R + 3, angle);
              const tickInner = polarToCartesian(CENTER, CENTER, OUTER_R - 8, angle);
              const numPos = polarToCartesian(CENTER, CENTER, NUMERAL_R, angle);
              const active = isHourActive(c, bounds);
              return (
                <React.Fragment key={c}>
                  <Line
                    x1={tickOuter.x}
                    y1={tickOuter.y}
                    x2={tickInner.x}
                    y2={tickInner.y}
                    stroke={active ? theme.colors.primary : theme.colors.border}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                  <SvgText
                    x={numPos.x}
                    y={numPos.y + 4}
                    fontSize={12}
                    fontWeight={active ? '700' : '400'}
                    fill={active ? theme.colors.text : theme.colors.textMuted}
                    textAnchor="middle"
                  >
                    {c}
                  </SvgText>
                </React.Fragment>
              );
            })}

            {/* Marca de marca (estilo esfera de reloj fino) bajo el 12 */}
            <SvgText
              x={CENTER}
              y={CENTER - OUTER_R / 2 - 2}
              fontSize={7}
              letterSpacing={1.5}
              fill={theme.colors.textMuted}
              textAnchor="middle"
              opacity={0.7}
            >
              URBAN BLADE
            </SvgText>

            {/* Manecilla arrastrable (la punta se dibuja aparte, como View con sombra real) */}
            {handTip ? (
              <Line x1={CENTER} y1={CENTER} x2={handTip.x} y2={handTip.y} stroke={theme.colors.primary} strokeWidth={3} strokeLinecap="round" />
            ) : null}

            {/* Centro: doble anillo tipo reloj fino */}
            <Circle cx={CENTER} cy={CENTER} r={HUB_R + 4} fill={theme.colors.primary} opacity={0.15} />
            <Circle cx={CENTER} cy={CENTER} r={HUB_R} fill={theme.colors.surface} stroke={theme.colors.primary} strokeWidth={2} />
          </Svg>

          {/* Ícono central (superpuesto: SVG no renderiza componentes RN) */}
          <View pointerEvents="none" style={{ position: 'absolute', left: CENTER - 9, top: CENTER - 9 }}>
            <Icon name="clock" size={18} color={theme.colors.primary} />
          </View>

          {/* Punta de la manecilla: View real (no SVG) para que la sombra dorada se vea de verdad */}
          {handTip ? (
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: handTip.x - 9,
                top: handTip.y - 9,
                width: 18,
                height: 18,
                borderRadius: 9,
                backgroundColor: theme.colors.primary,
                borderWidth: 2,
                borderColor: theme.colors.onPrimary,
                ...theme.shadow.gold,
              }}
            />
          ) : null}
        </View>
      </View>

      {/* Lector fijo: hora exacta bajo el dedo mientras se arrastra la manecilla.
          Sin `draggable` no hay forma de mover la manecilla, así que se omite. */}
      {draggable ? (
        <View
          style={{
            marginTop: theme.spacing.md,
            alignSelf: 'center',
            minWidth: 208,
            height: 40,
            paddingHorizontal: theme.spacing.sm,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.surface,
            borderWidth: 1.5,
            borderColor: theme.colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            ...theme.shadow.gold,
          }}
        >
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              opacity: readoutAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
            }}
          >
            <Icon name="clock" size={14} color={theme.colors.primary} />
            <AppText weight="bold" style={{ fontSize: 14 }}>
              {scrub ? toHHMM12(scrub.minutes) : ''}
            </AppText>
            {scrub ? (
              <>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: statusColor[scrub.status] }} />
                <AppText variant="caption" style={{ fontSize: 11 }} color={statusColor[scrub.status]} weight="semibold">
                  {STATUS_LABEL[scrub.status]}
                </AppText>
              </>
            ) : null}
          </Animated.View>
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              paddingHorizontal: theme.spacing.md,
              opacity: readoutAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            }}
          >
            <AppText variant="caption" muted style={{ fontSize: 10, textAlign: 'center' }}>
              Arrastra la manecilla para ver la hora
            </AppText>
          </Animated.View>
        </View>
      ) : null}

      {/* Leyenda: qué es cada color */}
      <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginTop: theme.spacing.md, alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: theme.colors.danger, opacity: 0.6 }} />
          <AppText variant="caption" muted style={{ fontSize: 10 }}>
            Ocupado
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: theme.colors.textMuted, opacity: 0.35 }} />
          <AppText variant="caption" muted style={{ fontSize: 10 }}>
            Descanso
          </AppText>
        </View>
        {pastArc ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: theme.colors.textMuted, opacity: 0.6 }} />
            <AppText variant="caption" muted style={{ fontSize: 10 }}>
              Ya pasó
            </AppText>
          </View>
        ) : null}
      </View>

      {/* Leyenda: qué significa cada tono del anillo (am vs pm) */}
      <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginTop: theme.spacing.xs, alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Icon name="sunny" size={12} color={theme.colors.primary} />
          <AppText variant="caption" muted style={{ fontSize: 10 }}>
            Mañana (tramo claro)
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Icon name="moon" size={12} color={theme.colors.primary} />
          <AppText variant="caption" muted style={{ fontSize: 10 }}>
            Tarde/noche (tramo dorado)
          </AppText>
        </View>
      </View>
    </View>
  );
}
