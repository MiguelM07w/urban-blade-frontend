import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useMutation } from '@tanstack/react-query';
import { AppText, GoogleIcon, useToast } from '@/components';
import { useTheme } from '@/theme';
import { authApi } from '@/api/endpoints';
import { useAuthStore } from '@/stores/auth.store';
import { GOOGLE_ENABLED, GOOGLE_IOS_CLIENT_ID, GOOGLE_WEB_CLIENT_ID } from '@/lib/env';

// @react-native-google-signin/google-signin es un módulo nativo: su código de nivel
// superior pide el TurboModule apenas se importa (no cuando se llama), así que un
// `import` normal ya tronaba en Expo Go con "TurboModuleRegistry.getEnforcing...
// could not be found" aunque nunca se usara el botón. Por eso aquí se pide con
// `require()` adentro de funciones, y solo cuando NO estamos en Expo Go — así el
// archivo se puede importar sin problema mientras se siga probando ahí.
const IS_EXPO_GO = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

/**
 * Botón "Continuar con Google". Pensado para @react-native-google-signin/google-signin
 * (no expo-auth-session/providers/google, deprecado), que canjea un `idToken` nativo
 * en el backend (POST /auth/google). Requiere un development build — no funciona en
 * Expo Go — y los Client ID de Google configurados (ver src/lib/env.ts).
 */
export function GoogleButton() {
  const theme = useTheme();
  const toast = useToast();
  const setSession = useAuthStore((s) => s.setSession);
  const [configured, setConfigured] = useState(false);

  useEffect(() => {
    if (IS_EXPO_GO || !GOOGLE_ENABLED) return;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { GoogleSignin } = require('@react-native-google-signin/google-signin');
    GoogleSignin.configure({
      webClientId: GOOGLE_WEB_CLIENT_ID,
      iosClientId: GOOGLE_IOS_CLIENT_ID || undefined,
    });
    setConfigured(true);
  }, []);

  const login = useMutation({
    mutationFn: (idToken: string) => authApi.google({ idToken }),
    onSuccess: (result) => setSession(result), // el redirect lo maneja (auth)/_layout
    onError: (e) => toast.showError(e),
  });

  const onPress = async () => {
    if (IS_EXPO_GO) {
      toast.show({ message: 'Google necesita un development build — no está disponible en Expo Go.' });
      return;
    }
    if (!GOOGLE_ENABLED || !configured) {
      toast.show({ message: 'Falta configurar EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID para activar Google.' });
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { GoogleSignin, isErrorWithCode, statusCodes } = require('@react-native-google-signin/google-signin');
    try {
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();
      const idToken = response.data?.idToken;
      if (idToken) login.mutate(idToken);
      else toast.show({ message: 'Google no devolvió el token. Revisa el Client ID (Web).' });
    } catch (error: unknown) {
      if (isErrorWithCode(error)) {
        const code = (error as { code?: string }).code;
        if (code === statusCodes.SIGN_IN_CANCELLED || code === statusCodes.IN_PROGRESS) return;
        if (code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
          toast.show({ message: 'Este dispositivo no tiene Google Play Services disponible.' });
          return;
        }
      }
      toast.show({ message: 'No se pudo iniciar sesión con Google.' });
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
