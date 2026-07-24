import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, Pressable, View } from 'react-native';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useMutation } from '@tanstack/react-query';
import { AppText, GoogleIcon, useToast } from '@/components';
import { useTheme } from '@/theme';
import { authApi } from '@/api/endpoints';
import { useAuthStore } from '@/stores/auth.store';
import {
  GOOGLE_ANDROID_CLIENT_ID,
  GOOGLE_ENABLED,
  GOOGLE_IOS_CLIENT_ID,
  GOOGLE_WEB_CLIENT_ID,
} from '@/lib/env';

// Necesario para cerrar la pestaña del navegador al volver del login de Google.
WebBrowser.maybeCompleteAuthSession();

/**
 * Botón "Continuar con Google". Obtiene un `idToken` con expo-auth-session y lo
 * canjea en el backend (POST /auth/google). Requiere configurar los Client ID de
 * Google (ver src/lib/env.ts). Si no están, avisa qué falta.
 */
export function GoogleButton() {
  const theme = useTheme();
  const toast = useToast();
  const setSession = useAuthStore((s) => s.setSession);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: GOOGLE_WEB_CLIENT_ID || undefined,
    iosClientId: GOOGLE_IOS_CLIENT_ID || undefined,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID || undefined,
  });

  const login = useMutation({
    mutationFn: (idToken: string) => authApi.google({ idToken }),
    onSuccess: (result) => setSession(result), // el redirect lo maneja (auth)/_layout
    onError: (e) => toast.showError(e),
  });

  useEffect(() => {
    if (!response) return;
    if (response.type === 'success') {
      const idToken = response.params?.id_token as string | undefined;
      if (idToken) login.mutate(idToken);
      else toast.show({ message: 'Google no devolvió el token. Revisa el Client ID (Web).' });
    } else if (response.type === 'error') {
      toast.show({ message: 'No se pudo iniciar sesión con Google.' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  const onPress = async () => {
    if (!GOOGLE_ENABLED) {
      toast.show({ message: 'Falta configurar EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID para activar Google.' });
      return;
    }
    // En nativo, expo-auth-session exige el client ID de la plataforma. Si falta,
    // `request` es null → evitamos el crash y explicamos qué hace falta.
    if (!request) {
      const needed =
        Platform.OS === 'android'
          ? 'EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID'
          : Platform.OS === 'ios'
            ? 'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID'
            : 'el client ID de tu plataforma';
      toast.show({ message: `Google en ${Platform.OS} necesita ${needed} y un development build (no Expo Go).` });
      return;
    }
    try {
      await promptAsync();
    } catch {
      toast.show({ message: 'No se pudo abrir el inicio de sesión de Google.' });
    }
  };

  const busy = login.isPending;

  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityLabel="Continuar con Google"
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: theme.radius.md,
        borderWidth: 1,
        borderColor: '#DADCE0',
        paddingVertical: 14,
        opacity: pressed || busy ? 0.85 : 1,
      })}
    >
      {busy ? (
        <ActivityIndicator color="#3C4043" />
      ) : (
        <View style={{ width: 20, height: 20, alignItems: 'center', justifyContent: 'center' }}>
          <GoogleIcon size={20} />
        </View>
      )}
      <AppText weight="semibold" style={{ color: '#3C4043' }}>
        Continuar con Google
      </AppText>
    </Pressable>
  );
}
