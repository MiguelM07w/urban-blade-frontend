import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { AppText, Icon, type IconName } from '@/components';
import { useTheme, type Theme } from '@/theme';

export interface BookingStepDef {
  icon: IconName;
  label: string;
}

type NodeState = 'done' | 'active' | 'todo';

const NODE_SIZE = 44;

function nodeVisual(theme: Theme, state: NodeState) {
  return {
    bg: state === 'done' ? theme.colors.primary : theme.colors.surface,
    borderColor: state === 'todo' ? theme.colors.border : theme.colors.primary,
    iconColor:
      state === 'done' ? theme.colors.onPrimary : state === 'active' ? theme.colors.primary : theme.colors.textMuted,
  };
}

/** Halo que respira alrededor del paso activo — marca "aquí estás" sin texto. */
function ActiveGlow({ active, color }: { active: boolean; color: string }) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (active) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 900, easing: Easing.in(Easing.quad) }),
        ),
        -1,
      );
    } else {
      pulse.value = withTiming(0, { duration: 200 });
    }
  }, [active, pulse]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0, 0.5]),
    transform: [{ scale: interpolate(pulse.value, [0, 1], [1, 1.4]) }],
  }));

  if (!active) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: NODE_SIZE,
          height: NODE_SIZE,
          borderRadius: NODE_SIZE / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

/** Segmento de riel entre dos nodos: se llena de dorado al completar el paso anterior. */
function TrackSegment({ filled, trackColor, fillColor }: { filled: boolean; trackColor: string; fillColor: string }) {
  const fill = useSharedValue(filled ? 1 : 0);

  useEffect(() => {
    fill.value = withTiming(filled ? 1 : 0, { duration: 420, easing: Easing.out(Easing.cubic) });
  }, [filled, fill]);

  const style = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <View style={{ flex: 1, height: 2, borderRadius: 1, backgroundColor: trackColor, overflow: 'hidden' }}>
      <Animated.View style={[{ height: 2, backgroundColor: fillColor }, style]} />
    </View>
  );
}

/**
 * Riel de progreso propio del agendamiento: nodos circulares con ícono por paso,
 * halo pulsante en el paso activo y check dorado en los completados.
 */
export function BookingStepper({ steps, activeIndex }: { steps: BookingStepDef[]; activeIndex: number }) {
  const theme = useTheme();

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {steps.map((step, i) => {
          const state: NodeState = i < activeIndex ? 'done' : i === activeIndex ? 'active' : 'todo';
          const { bg, borderColor, iconColor } = nodeVisual(theme, state);
          return (
            <React.Fragment key={step.label}>
              <View style={{ width: NODE_SIZE, height: NODE_SIZE, alignItems: 'center', justifyContent: 'center' }}>
                <ActiveGlow active={state === 'active'} color={theme.colors.primary} />
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: bg,
                    borderWidth: state === 'todo' ? 1.5 : 0,
                    borderColor,
                  }}
                >
                  <Icon name={state === 'done' ? 'check' : step.icon} size={16} color={iconColor} />
                </View>
              </View>
              {i < steps.length - 1 ? (
                <TrackSegment filled={i < activeIndex} trackColor={theme.colors.border} fillColor={theme.colors.primary} />
              ) : null}
            </React.Fragment>
          );
        })}
      </View>

      {/* Misma estructura fija-44 + espaciador flex:1 que la fila de nodos de arriba,
          para que cada etiqueta quede exactamente debajo de su ícono. */}
      <View style={{ flexDirection: 'row', marginTop: 6 }}>
        {steps.map((step, i) => (
          <React.Fragment key={step.label}>
            <View style={{ width: NODE_SIZE, alignItems: 'center' }}>
              <AppText
                variant="caption"
                numberOfLines={1}
                color={i === activeIndex ? theme.colors.primary : theme.colors.textMuted}
                weight={i === activeIndex ? 'semibold' : undefined}
                style={{ fontSize: 10 }}
              >
                {step.label}
              </AppText>
            </View>
            {i < steps.length - 1 ? <View style={{ flex: 1 }} /> : null}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}
