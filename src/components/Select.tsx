import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Modal, PanResponder, Pressable, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

const SCREEN_H = Dimensions.get('window').height;
const LIST_MAX_H = Math.round(SCREEN_H * 0.5);

export interface SelectOption {
  label: string;
  value: string;
  sublabel?: string;
  icon?: IconName;
}

interface Props {
  label?: string;
  placeholder?: string;
  value?: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  leftIcon?: IconName;
  disabled?: boolean;
  title?: string; // encabezado del sheet (por defecto usa `label`)
}

/** Campo desplegable: abre un sheet inferior (arrastrable para cerrar) con las opciones. */
export function Select({
  label,
  placeholder = 'Seleccionar…',
  value,
  options,
  onChange,
  leftIcon,
  disabled,
  title,
}: Props) {
  const theme = useTheme();
  const { colors, radius, spacing } = theme;
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  // Animación de entrada / arrastre para cerrar.
  const translateY = useRef(new Animated.Value(0)).current;
  const sheetHRef = useRef(SCREEN_H * 0.6);

  // Scrollbar dorado + gating del gesto (solo cierra si la lista está arriba del todo).
  const scrollY = useRef(new Animated.Value(0)).current;
  const atTopRef = useRef(true);
  const [contentH, setContentH] = useState(0);
  const [viewH, setViewH] = useState(0);

  useEffect(() => {
    const id = scrollY.addListener(({ value: v }) => {
      atTopRef.current = v <= 1;
    });
    return () => scrollY.removeListener(id);
  }, [scrollY]);

  const animateIn = () => {
    atTopRef.current = true;
    translateY.setValue(sheetHRef.current);
    Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 3, speed: 14 }).start();
  };

  const close = () => {
    Animated.timing(translateY, {
      toValue: sheetHRef.current,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setOpen(false);
      translateY.setValue(0);
    });
  };

  const springBack = () =>
    Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      // Solo tomamos el gesto si es un arrastre claramente hacia abajo y la lista está arriba.
      onMoveShouldSetPanResponder: (_, g) =>
        atTopRef.current && g.dy > 6 && g.dy > Math.abs(g.dx) * 1.5,
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 110 || g.vy > 0.7) close();
        else springBack();
      },
      onPanResponderTerminate: () => springBack(),
    }),
  ).current;

  // Geometría del thumb del scrollbar.
  const scrollable = contentH > viewH + 1;
  const thumbH = scrollable ? Math.max(28, (viewH * viewH) / contentH) : 0;
  const maxScroll = Math.max(1, contentH - viewH);
  const maxThumb = Math.max(1, viewH - thumbH);
  const thumbY = useMemo(
    () =>
      scrollY.interpolate({
        inputRange: [0, maxScroll],
        outputRange: [0, maxThumb],
        extrapolate: 'clamp',
      }),
    [scrollY, maxScroll, maxThumb],
  );

  return (
    <View style={{ marginBottom: spacing.md }}>
      {label ? (
        <AppText variant="label" muted style={{ marginBottom: spacing.xs }}>
          {label}
        </AppText>
      ) : null}

      <Pressable
        onPress={() => !disabled && setOpen(true)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 52,
          paddingHorizontal: spacing.md,
          borderWidth: 1.5,
          borderColor: open ? colors.primary : colors.border,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          opacity: disabled ? 0.5 : 1,
        }}
      >
        {leftIcon ? (
          <Icon name={leftIcon} size={18} color={colors.textMuted} style={{ marginRight: spacing.sm }} />
        ) : null}
        <View style={{ flex: 1 }}>
          <AppText color={selected ? colors.text : colors.textMuted} numberOfLines={1}>
            {selected ? selected.label : placeholder}
          </AppText>
          {selected?.sublabel ? (
            <AppText variant="caption" muted numberOfLines={1}>
              {selected.sublabel}
            </AppText>
          ) : null}
        </View>
        <Icon name="chevronDown" size={18} color={colors.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onShow={animateIn} onRequestClose={close}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }} onPress={close}>
          <Animated.View
            {...pan.panHandlers}
            onLayout={(e) => {
              sheetHRef.current = e.nativeEvent.layout.height;
            }}
            style={{
              transform: [{ translateY }],
              backgroundColor: colors.surface,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.sm,
              paddingBottom: spacing.xl,
            }}
          >
            {/* Handle + título (afordancia de arrastre) */}
            <View
              style={{
                alignSelf: 'center',
                width: 44,
                height: 5,
                borderRadius: 3,
                backgroundColor: colors.primary,
                opacity: 0.6,
                marginBottom: spacing.md,
              }}
            />
            {(title ?? label) ? (
              <AppText variant="subtitle" style={{ marginBottom: spacing.sm }}>
                {title ?? label}
              </AppText>
            ) : null}

            <View style={{ position: 'relative' }}>
              <Animated.ScrollView
                style={{ maxHeight: LIST_MAX_H }}
                showsVerticalScrollIndicator={false}
                onLayout={(e) => setViewH(e.nativeEvent.layout.height)}
                onContentSizeChange={(_, h) => setContentH(h)}
                scrollEventThrottle={16}
                onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
                  useNativeDriver: true,
                })}
              >
                {options.map((o) => {
                  const on = o.value === value;
                  return (
                    <Pressable
                      key={o.value}
                      onPress={() => {
                        onChange(o.value);
                        close();
                      }}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: spacing.md,
                        paddingVertical: spacing.md,
                        paddingHorizontal: spacing.md,
                        paddingRight: spacing.md + 8, // espacio para el scrollbar
                        borderRadius: radius.md,
                        backgroundColor: on ? colors.primarySoft : 'transparent',
                        marginBottom: 4,
                      }}
                    >
                      {o.icon ? (
                        <Icon name={o.icon} size={18} color={on ? colors.primary : colors.textMuted} />
                      ) : null}
                      <View style={{ flex: 1 }}>
                        <AppText weight={on ? 'semibold' : undefined} color={on ? colors.primary : colors.text}>
                          {o.label}
                        </AppText>
                        {o.sublabel ? (
                          <AppText variant="caption" muted numberOfLines={1}>
                            {o.sublabel}
                          </AppText>
                        ) : null}
                      </View>
                      {on ? <Icon name="checkCircle" size={20} color={colors.primary} /> : null}
                    </Pressable>
                  );
                })}
              </Animated.ScrollView>

              {/* Scrollbar dorado */}
              {scrollable ? (
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    width: 4,
                    height: viewH,
                    borderRadius: 2,
                    backgroundColor: colors.border,
                    opacity: 0.4,
                  }}
                >
                  <Animated.View
                    style={{
                      width: 4,
                      height: thumbH,
                      borderRadius: 2,
                      backgroundColor: colors.primary,
                      transform: [{ translateY: thumbY }],
                    }}
                  />
                </View>
              ) : null}
            </View>
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
}
