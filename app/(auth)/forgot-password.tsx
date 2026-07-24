import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppText, Button, Icon, Input, Screen, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useForgotPassword } from '@/hooks/useAuth';
import { forgotSchema, type ForgotForm } from '@/lib/validation';
import { makeAuthStyles } from '@/styles/auth.styles';

export default function ForgotPasswordScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeAuthStyles);
  const toast = useToast();
  const router = useRouter();
  const forgot = useForgotPassword();

  const { control, handleSubmit } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const res = await forgot.mutateAsync({ email: values.email.trim() });
      if (res?.resetToken) {
        // Desarrollo sin SMTP: el backend devuelve el token para probar el flujo.
        toast.showSuccess('Modo desarrollo: te prellenamos el código.');
        router.push(`/(auth)/reset-password?token=${encodeURIComponent(res.resetToken)}` as never);
      } else {
        // Producción: el enlace/código viaja por correo.
        toast.showSuccess('Si el correo existe, te enviamos las instrucciones.');
        router.push('/(auth)/reset-password');
      }
    } catch (e) {
      toast.showError(e);
    }
  });

  return (
    <Screen scroll keyboardAvoiding gradient>
      <View style={styles.header}>
        <View style={styles.brandMark}>
          <Icon name="mail" size={30} color={theme.colors.primary} />
        </View>
        <AppText variant="title">Recuperar contraseña</AppText>
        <View style={styles.titleAccent} />
        <AppText variant="body" muted style={styles.subtitle}>
          Ingresa tu correo y te enviaremos un enlace con el código para restablecerla.
        </AppText>
      </View>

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
        <View style={styles.submitWrap}>
          <Button title="Enviar instrucciones" icon="send" onPress={onSubmit} loading={forgot.isPending} />
        </View>
      </View>

      <View style={styles.footerRow}>
        <Icon name="chevronBack" size={16} color={theme.colors.primary} />
        <AppText variant="body" color={theme.colors.primary} weight="semibold" onPress={() => router.push('/(auth)/reset-password')}>
          Ya tengo un código
        </AppText>
      </View>

      <AppText
        variant="caption"
        muted
        align="center"
        style={{ marginTop: theme.spacing.lg }}
        onPress={() => router.replace('/(auth)/login')}
      >
        Volver a iniciar sesión
      </AppText>
    </Screen>
  );
}
