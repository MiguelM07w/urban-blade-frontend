import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppText, AuthHeader, Button, Icon, Input, OtpInput, Screen, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useForgotPassword, useVerifyResetCode } from '@/hooks/useAuth';
import { verifyCodeSchema, type VerifyCodeForm } from '@/lib/validation';
import { makeAuthStyles } from '@/styles/auth.styles';

/**
 * Paso 2 del flujo de recuperación (de 3): valida el código de 6 dígitos contra
 * `POST /auth/verify-reset-code` — NO consume el código ni cambia la contraseña,
 * solo confirma que es correcto antes de dejar pasar al paso 3.
 */
export default function VerifyResetCodeScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeAuthStyles);
  const toast = useToast();
  const router = useRouter();
  const verify = useVerifyResetCode();
  const resend = useForgotPassword();
  // email/code pueden llegar precargados desde "¿Olvidaste tu contraseña?"
  // (email siempre; code solo en desarrollo sin SMTP, como respaldo para probar).
  const params = useLocalSearchParams<{ email?: string; code?: string }>();

  const { control, handleSubmit, setValue, getValues } = useForm<VerifyCodeForm>({
    resolver: zodResolver(verifyCodeSchema),
    defaultValues: { email: params.email ?? '', code: params.code ?? '' },
  });

  useEffect(() => {
    if (params.email) setValue('email', params.email);
    if (params.code) setValue('code', params.code);
  }, [params.email, params.code, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      const email = values.email.trim();
      const code = values.code.trim();
      await verify.mutateAsync({ email, code });
      router.push(
        `/(auth)/reset-password?email=${encodeURIComponent(email)}&code=${encodeURIComponent(code)}` as never,
      );
    } catch (e) {
      toast.showError(e);
    }
  });

  const onResend = async () => {
    const email = getValues('email')?.trim();
    if (!email) {
      toast.show({ message: 'Ingresa tu correo primero.' });
      return;
    }
    try {
      const res = await resend.mutateAsync({ email });
      toast.showSuccess('Código reenviado. Revisa tu correo.');
      if (res?.resetCode) setValue('code', res.resetCode);
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Screen scroll keyboardAvoiding gradient>
      <AuthHeader
        icon={<Icon name="shield" size={28} color={theme.colors.primary} />}
        kicker="Verificación"
        title="Ingresa el código"
        subtitle="Escribe el código de 6 dígitos que te enviamos por correo."
      />

      <View style={styles.form}>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <Input
              label="Correo"
              leftIcon="mail"
              placeholder="tucorreo@ejemplo.com"
              keyboardType="email-address"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={fieldState.error?.message}
            />
          )}
        />

        <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
          Código de 6 dígitos
        </AppText>
        <Controller
          control={control}
          name="code"
          render={({ field: { onChange, value }, fieldState }) => (
            <View style={{ marginBottom: theme.spacing.md }}>
              <OtpInput length={6} value={value ?? ''} onChange={onChange} error={!!fieldState.error} />
              {fieldState.error ? (
                <AppText
                  variant="caption"
                  color={theme.colors.danger}
                  style={{ marginTop: theme.spacing.xs, textAlign: 'center' }}
                >
                  {fieldState.error.message}
                </AppText>
              ) : null}
            </View>
          )}
        />

        <View style={styles.submitWrap}>
          <Button title="Verificar código" icon="checkCircle" onPress={onSubmit} loading={verify.isPending} />
        </View>

        <AppText
          variant="body"
          color={theme.colors.primary}
          weight="semibold"
          align="center"
          style={{ marginTop: theme.spacing.md }}
          onPress={resend.isPending ? undefined : onResend}
        >
          {resend.isPending ? 'Reenviando…' : 'Reenviar código'}
        </AppText>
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
