import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { ApiError } from '@/types';
import { AppText } from './AppText';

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

/** Turn any thrown value into a user-facing message (prefers backend `message`). */
export function errorMessage(error: unknown, fallback = 'Ocurrió un error.'): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return fallback;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastOptions | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = useCallback(() => {
    Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() =>
      setToast(null),
    );
  }, [opacity]);

  const show = useCallback(
    (opts: ToastOptions) => {
      if (timer.current) clearTimeout(timer.current);
      setToast(opts);
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, 3500);
    },
    [hide, opacity],
  );

  const value: ToastContextValue = {
    show,
    showError: (error, fallback) => show({ message: errorMessage(error, fallback), type: 'error' }),
    showSuccess: (message) => show({ message, type: 'success' }),
  };

  useEffect(() => () => timer.current ? clearTimeout(timer.current) : undefined, []);

  const bg =
    toast?.type === 'error'
      ? theme.colors.danger
      : toast?.type === 'success'
        ? theme.colors.success
        : theme.colors.surfaceAlt;
  const fg = toast?.type === 'info' ? theme.colors.text : '#fff';

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.wrap,
            { bottom: insets.bottom + 24, opacity, transform: [{ translateY: opacity.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] },
          ]}
        >
          <View style={[styles.toast, { backgroundColor: bg, borderRadius: theme.radius.md }]}>
            <AppText color={fg} weight="medium">{toast.message}</AppText>
          </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: 520,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
});
