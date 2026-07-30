import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { ApiError } from '@/types';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type ToastType = 'info' | 'success' | 'error';

interface ToastOptions {
  message: string;
  type?: ToastType;
}

interface ToastContextValue {
  show: (opts: ToastOptions) => void;
  showError: (error: unknown, fallback?: string) => void;
  showSuccess: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

// Mensajes exactos del backend que conviene traducir a algo más claro para el
// usuario final, sin perder precisión ni exponer detalles de seguridad (p. ej. NO
// distinguimos "correo no existe" de "contraseña incorrecta" — el backend las une
// a propósito para no revelar qué correos están registrados).
const FRIENDLY_MESSAGES: Record<string, string> = {
  'Credenciales inválidas': 'Correo o contraseña incorrectos. Verifica tus datos e intenta de nuevo.',
};

// Heurística para mensajes de validación técnicos que a veces llegan crudos del
// backend (class-validator, en inglés — p. ej. "email must be an email"): no deben
// mostrarse tal cual a un usuario final.
const TECHNICAL_PATTERN = /\bmust\b|\bshould not be\b|\bis not\b|\bshould be\b/i;

/** Turn any thrown value into a user-facing message (prefers backend `message`). */
export function errorMessage(error: unknown, fallback = 'Ocurrió un error.'): string {
  const raw =
    error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : typeof error === 'string'
          ? error
          : undefined;
  if (!raw) return fallback;
  if (FRIENDLY_MESSAGES[raw]) return FRIENDLY_MESSAGES[raw];
  if (TECHNICAL_PATTERN.test(raw)) return 'Revisa los datos ingresados e intenta de nuevo.';
  return raw;
}

const TOAST_ICON: Record<ToastType, IconName> = {
  error: 'warning',
  success: 'checkCircle',
  info: 'info',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastOptions | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-16)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: -16, duration: 180, useNativeDriver: true }),
    ]).start(() => setToast(null));
  }, [opacity, translateY]);

  const show = useCallback(
    (opts: ToastOptions) => {
      if (timer.current) clearTimeout(timer.current);
      setToast(opts);
      translateY.setValue(-16);
      opacity.setValue(0);
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 6, speed: 16 }),
      ]).start();
      // Los errores se quedan más tiempo — hay más que leer y conviene dar chance
      // de reaccionar antes de que se esfumen solos.
      const duration = opts.type === 'error' ? 4500 : 3000;
      timer.current = setTimeout(hide, duration);
    },
    [hide, opacity, translateY],
  );

  const value: ToastContextValue = {
    show,
    showError: (error, fallback) => show({ message: errorMessage(error, fallback), type: 'error' }),
    showSuccess: (message) => show({ message, type: 'success' }),
  };

  useEffect(() => () => (timer.current ? clearTimeout(timer.current) : undefined), []);

  const type: ToastType = toast?.type ?? 'info';
  const tone =
    type === 'error' ? theme.colors.danger : type === 'success' ? theme.colors.success : theme.colors.info;
  const toneSoft =
    type === 'error'
      ? 'rgba(229,72,77,0.16)'
      : type === 'success'
        ? 'rgba(61,163,93,0.16)'
        : 'rgba(76,141,255,0.16)';

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="box-none"
          style={[styles.wrap, { top: insets.top + 12, opacity, transform: [{ translateY }] }]}
        >
          <Pressable
            onPress={hide}
            style={[
              styles.toast,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderLeftColor: tone,
                borderRadius: theme.radius.lg,
                ...theme.shadow.card,
              },
            ]}
          >
            <View style={[styles.iconWrap, { backgroundColor: toneSoft }]}>
              <Icon name={TOAST_ICON[type]} size={19} color={tone} />
            </View>
            <AppText variant="body" weight="semibold" style={styles.message}>
              {toast.message}
            </AppText>
            <Icon name="close" size={16} color={theme.colors.textMuted} />
          </Pressable>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    maxWidth: 520,
    width: '100%',
    borderWidth: 1,
    borderLeftWidth: 4,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { flex: 1 },
});
