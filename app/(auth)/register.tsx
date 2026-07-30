import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppText, AuthHeader, Button, Icon, Input, PhoneInput, Screen, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useRegister } from '@/hooks/useAuth';
import { PHONE_DEFAULT_PREFIX, registerSchema, type RegisterForm } from '@/lib/validation';
import { makeAuthStyles } from '@/styles/auth.styles';

export default function RegisterScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeAuthStyles);
  const toast = useToast();
  const router = useRouter();
  const register = useRegister();

  const { control, handleSubmit } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    // El código de país (+52) es fijo en el formulario — el campo solo guarda los
    // 10 dígitos locales; se concatenan al enviar.
    defaultValues: { name: '', email: '', password: '', phone: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const digits = values.phone?.trim();
      const phone = digits ? `${PHONE_DEFAULT_PREFIX}${digits}` : undefined;
      await register.mutateAsync({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        ...(phone ? { phone } : {}),
      });
    } catch (e) {
      toast.showError(e);
    }
  });

  return (
    <Screen scroll keyboardAvoiding gradient>
      <Pressable style={styles.backButton} onPress={() => router.replace('/')} hitSlop={8}>
        <Icon name="chevronBack" size={20} color={theme.colors.primary} />
        <AppText variant="label" color={theme.colors.primary}>
          Inicio
        </AppText>
      </Pressable>

      <AuthHeader
        icon={
          <Text style={styles.brandMonogram} allowFontScaling={false}>
            UB
          </Text>
        }
        kicker="Nueva cuenta"
        title="Crea tu cuenta"
        subtitle="Únete a Urban Blade y reserva en segundos."
      />

      <View style={styles.form}>
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <Input
              label="Nombre"
              placeholder="Tu nombre"
              autoCapitalize="words"
              leftIcon="person"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <Input
              label="Correo"
              placeholder="tucorreo@ejemplo.com"
              keyboardType="email-address"
              autoComplete="email"
              leftIcon="mail"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <PhoneInput
              label="Teléfono (opcional)"
              value={value ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <Input
              label="Contraseña"
              placeholder="Mínimo 6 caracteres"
              secure
              leftIcon="lock"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={fieldState.error?.message}
            />
          )}
        />

        <View style={styles.submitWrap}>
          <Button
            title="Crear cuenta"
            icon="person"
            onPress={onSubmit}
            loading={register.isPending}
          />
        </View>
      </View>

      <View style={styles.footerRow}>
        <AppText variant="body" muted>
          ¿Ya tienes cuenta?
        </AppText>
        <AppText
          variant="body"
          color={theme.colors.primary}
          weight="semibold"
          onPress={() => router.replace('/(auth)/login')}
        >
          Inicia sesión
        </AppText>
      </View>
    </Screen>
  );
}