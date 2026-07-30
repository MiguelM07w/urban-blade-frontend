import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppText, AuthHeader, Button, Icon, Input, Screen, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useResetPassword } from '@/hooks/useAuth';
import { resetSchema, type ResetForm } from '@/lib/validation';
import { makeAuthStyles } from '@/styles/auth.styles';
import { ApiError } from '@/types';

/**
 * Paso 3 (último) del flujo de recuperación: solo pide la nueva contraseña — el
 * email/código ya se verificaron en el paso 2 y llegan como parámetros (no se
 * vuelven a mostrar). `token` es solo para el flujo antiguo por deep link.
 */
export default function ResetPasswordScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeAuthStyles);
  const toast = useToast();
  const router = useRouter();
  const reset = useResetPassword();
  const params = useLocalSearchParams<{ token?: string; email?: string; code?: string }>();
  const fromLink = !!params.token;

  const { control, handleSubmit, setValue } = useForm<ResetForm>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      token: params.token ?? '',
      email: params.email ?? '',
      code: params.code ?? '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (params.token) setValue('token', params.token);
    if (params.email) setValue('email', params.email);
    if (params.code) setValue('code', params.code);
  }, [params.token, params.email, params.code, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (fromLink) {
        await reset.mutateAsync({ token: (values.token ?? '').trim(), newPassword: values.newPassword });
      } else {
        await reset.mutateAsync({
          email: (values.email ?? '').trim(),
          code: (values.code ?? '').trim(),
          newPassword: values.newPassword,
        });
      }
      toast.showSuccess('Contraseña actualizada. Inicia sesión.');
      router.replace('/(auth)/login');
    } catch (e) {
      // El código expira a los 30 min — pudo vencer entre el paso 2 y este.
      // Se manda de vuelta a pedir uno nuevo, en vez de dejarlo atorado aquí.
      if (!fromLink && e instanceof ApiError && e.statusCode === 401) {
        toast.show({ message: 'El código expiró o ya no es válido. Solicita uno nuevo.' });
        router.replace(
          `/(auth)/verify-reset-code${params.email ? `?email=${encodeURIComponent(params.email)}` : ''}` as never,
        );
        return;
      }
      toast.showError(e);
    }
  });

  return (
    <Screen scroll keyboardAvoiding gradient>
      <AuthHeader
        icon={<Icon name="lock" size={28} color={theme.colors.primary} />}
        kicker="Seguridad"
        title="Nueva contraseña"
        subtitle="Define tu nueva contraseña para terminar de recuperar tu cuenta."
      />

      <View style={styles.form}>
        {fromLink ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: theme.colors.primarySoft,
              borderRadius: theme.radius.sm,
              paddingHorizontal: theme.spacing.md,
              paddingVertical: 8,
              marginBottom: theme.spacing.sm,
            }}
          >
            <Icon name="checkCircle" size={15} color={theme.colors.primary} />
            <AppText variant="caption" color={theme.colors.primary} weight="semibold">
              Código detectado del enlace de tu correo.
            </AppText>
          </View>
        ) : null}

        <Controller
          control={control}
          name="newPassword"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <Input
              label="Nueva contraseña"
              leftIcon="lock"
              placeholder="Mínimo 6 caracteres"
              secure
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <Input
              label="Confirmar contraseña"
              leftIcon="lock"
              placeholder="Repite tu nueva contraseña"
              secure
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <View style={styles.submitWrap}>
          <Button title="Restablecer contraseña" icon="checkCircle" onPress={onSubmit} loading={reset.isPending} />
        </View>
      </View>

      <AppText
        variant="caption"
        muted
        align="center"
        style={{ marginTop: theme.spacing.xl }}
        onPress={() => router.replace('/(auth)/login')}
      >
        Volver a iniciar sesión
      </AppText>
    </Screen>
  );
}
