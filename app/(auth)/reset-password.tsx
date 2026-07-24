import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppText, Button, Icon, Input, Screen, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useResetPassword } from '@/hooks/useAuth';
import { resetSchema, type ResetForm } from '@/lib/validation';
import { makeAuthStyles } from '@/styles/auth.styles';

export default function ResetPasswordScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeAuthStyles);
  const toast = useToast();
  const router = useRouter();
  const reset = useResetPassword();
  // El token puede llegar por deep link del correo (?token=...).
  const params = useLocalSearchParams<{ token?: string }>();
  const fromLink = !!params.token;

  const { control, handleSubmit, setValue } = useForm<ResetForm>({
    resolver: zodResolver(resetSchema),
    defaultValues: { token: params.token ?? '', newPassword: '' },
  });

  useEffect(() => {
    if (params.token) setValue('token', params.token);
  }, [params.token, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await reset.mutateAsync({ token: values.token.trim(), newPassword: values.newPassword });
      toast.showSuccess('Contraseña actualizada. Inicia sesión.');
      router.replace('/(auth)/login');
    } catch (e) {
      toast.showError(e);
    }
  });

  return (
    <Screen scroll keyboardAvoiding gradient>
      <View style={styles.header}>
        <View style={styles.brandMark}>
          <Icon name="lock" size={28} color={theme.colors.primary} />
        </View>
        <AppText variant="title">Nueva contraseña</AppText>
        <View style={styles.titleAccent} />
        <AppText variant="body" muted style={styles.subtitle}>
          Ingresa el código que recibiste por correo y define tu nueva contraseña.
        </AppText>
      </View>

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
          name="token"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <Input
              label="Código"
              leftIcon="shield"
              placeholder="Código de tu correo"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="none"
              error={fieldState.error?.message}
            />
          )}
        />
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
