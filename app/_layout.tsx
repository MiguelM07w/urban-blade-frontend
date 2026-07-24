import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StripeProvider } from '@stripe/stripe-react-native';
import { queryClient } from '@/lib/queryClient';
import { ThemeProvider, useTheme } from '@/theme';
import { Loading, ToastProvider } from '@/components';
import { useAuthStore } from '@/stores/auth.store';
import { STRIPE_ENABLED, STRIPE_PUBLISHABLE_KEY } from '@/lib/env';

function RootNavigator() {
  const theme = useTheme();
  const status = useAuthStore((s) => s.status);

  // Keep the navigator ALWAYS mounted (expo-router requirement) and cover the
  // screen with a splash overlay while the session hydrates from secure store.
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: 'fade',
        }}
      />
      {status === 'loading' ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.background }]}>
          <Loading label="Urban Blade" />
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  useEffect(() => {
    void useAuthStore.getState().hydrate();
  }, []);

  const tree = (
    <ThemeProvider>
      <ToastProvider>
        <RootNavigator />
      </ToastProvider>
    </ThemeProvider>
  );

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        {/* Stripe solo si hay Publishable Key; si no, degrada elegante (sin pago con tarjeta). */}
        {STRIPE_ENABLED ? (
          <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY} merchantIdentifier="merchant.urbanblade">
            {tree}
          </StripeProvider>
        ) : (
          tree
        )}
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
