import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppText, Button, Icon, Input, Screen, useToast } from '@/components';
import { GoogleButton } from '@/features/auth/GoogleButton';
import { useTheme, useThemedStyles } from '@/theme';
import { useLogin } from '@/hooks/useAuth';
import { loginSchema, type LoginForm } from '@/lib/validation';
import { makeAuthStyles } from '@/styles/auth.styles';

export default function LoginScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeAuthStyles);
  const toast = useToast();
  const router = useRouter();
  const login = useLogin();

  const { control, handleSubmit } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
      // Redirect is handled by (auth)/_layout once the session is set.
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

      <View style={styles.header}>
        {/* Monograma UB — si prefieres, cambia el AppText por
            <Image source={require('@/assets/logo-ub.png')} style={{ width: 40, height: 40 }} /> */}
        <View style={styles.brandMark}>
          <Text style={styles.brandMonogram} allowFontScaling={false}>
            UB
          </Text>
        </View>
        <AppText variant="title">Bienvenido de vuelta</AppText>
        <View style={styles.titleAccent} />
        <AppText variant="body" muted style={styles.subtitle}>
          Inicia sesión para reservar tu próximo corte.
        </AppText>
      </View>

      <View style={styles.form}>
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
          name="password"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <Input
              label="Contraseña"
              placeholder="••••••••"
              secure
              leftIcon="lock"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={fieldState.error?.message}
            />
          )}
        />

        <Link href="/(auth)/forgot-password" style={styles.linkRight}>
          <AppText variant="caption" color={theme.colors.primary} weight="semibold">
            ¿Olvidaste tu contraseña?
          </AppText>
        </Link>

        <View style={styles.submitWrap}>
          <Button
            title="Iniciar sesión"
            icon="login"
            onPress={onSubmit}
            loading={login.isPending}
          />
        </View>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <AppText variant="caption" muted>
            o continúa con
          </AppText>
          <View style={styles.dividerLine} />
        </View>

        <GoogleButton />
      </View>

      <View style={styles.footerRow}>
        <AppText variant="body" muted>
          ¿No tienes cuenta?
        </AppText>
        <AppText
          variant="body"
          color={theme.colors.primary}
          weight="semibold"
          onPress={() => router.push('/(auth)/register')}
        >
          Regístrate
        </AppText>
      </View>
    </Screen>
  );
}