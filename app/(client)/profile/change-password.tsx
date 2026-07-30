import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, BackHeader, Button, Icon, Input, OtpInput, Screen, useToast } from '@/components';
import { useTheme } from '@/theme';
import { useForgotPassword, useLogout, useResetPassword, useSession, useVerifyResetCode } from '@/hooks/useAuth';

type Step = 'send' | 'code' | 'password';

/**
 * Cambio de contraseña desde el perfil, reutilizando el mismo flujo de código por
 * correo de "¿Olvidaste tu contraseña?" (no hay endpoint de "cambiar con la
 * contraseña actual" todavía) — email precargado de la sesión, sin volver a pedirlo.
 * Vive fuera de (auth) porque ese layout redirige a los usuarios ya logueados.
 */
export default function ChangePasswordScreen() {
  const theme = useTheme();
  const toast = useToast();
  const router = useRouter();
  const { user } = useSession();
  const logout = useLogout();
  const forgot = useForgotPassword();
  const verify = useVerifyResetCode();
  const reset = useResetPassword();

  const [step, setStep] = useState<Step>('send');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const email = user?.email ?? '';

  const onSend = async () => {
    if (!email) return;
    try {
      await forgot.mutateAsync({ email });
      toast.showSuccess('Te enviamos un código de 6 dígitos a tu correo.');
      setStep('code');
    } catch (e) {
      toast.showError(e);
    }
  };

  const onVerify = async () => {
    if (code.trim().length !== 6) {
      toast.show({ message: 'El código tiene 6 dígitos.' });
      return;
    }
    try {
      await verify.mutateAsync({ email, code: code.trim() });
      setStep('password');
    } catch (e) {
      toast.showError(e);
    }
  };

  const onResend = async () => {
    try {
      await forgot.mutateAsync({ email });
      toast.showSuccess('Código reenviado. Revisa tu correo.');
    } catch (e) {
      toast.showError(e);
    }
  };

  const onReset = async () => {
    if (newPassword.length < 6) {
      toast.show({ message: 'La contraseña debe tener mínimo 6 caracteres.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.show({ message: 'Las contraseñas no coinciden.' });
      return;
    }
    try {
      await reset.mutateAsync({ email, code: code.trim(), newPassword });
      toast.showSuccess('Contraseña actualizada. Inicia sesión de nuevo.');
      await logout.mutateAsync().catch(() => {});
      router.replace('/(auth)/login');
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Screen scroll keyboardAvoiding>
      <BackHeader title="Cambiar contraseña" />

      <AppText variant="caption" muted style={{ marginBottom: theme.spacing.lg }}>
        {step === 'send'
          ? 'Te enviaremos un código de 6 dígitos a tu correo para confirmar el cambio.'
          : step === 'code'
            ? `Escribe el código de 6 dígitos que enviamos a ${email}.`
            : 'Define tu nueva contraseña. Tendrás que iniciar sesión de nuevo después.'}
      </AppText>

      {step === 'send' ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: theme.spacing.lg }}>
            <Icon name="mail" size={16} color={theme.colors.primary} />
            <AppText weight="semibold">{email}</AppText>
          </View>
          <Button title="Enviar código" icon="send" onPress={onSend} loading={forgot.isPending} />
        </>
      ) : null}

      {step === 'code' ? (
        <>
          <OtpInput length={6} value={code} onChange={setCode} />
          <Button
            title="Verificar código"
            icon="checkCircle"
            onPress={onVerify}
            loading={verify.isPending}
            style={{ marginTop: theme.spacing.lg }}
          />
          <AppText
            variant="body"
            color={theme.colors.primary}
            weight="semibold"
            align="center"
            style={{ marginTop: theme.spacing.md }}
            onPress={forgot.isPending ? undefined : onResend}
          >
            {forgot.isPending ? 'Reenviando…' : 'Reenviar código'}
          </AppText>
        </>
      ) : null}

      {step === 'password' ? (
        <>
          <Input
            label="Nueva contraseña"
            leftIcon="lock"
            placeholder="Mínimo 6 caracteres"
            secure
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <Input
            label="Confirmar contraseña"
            leftIcon="lock"
            placeholder="Repite tu nueva contraseña"
            secure
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <Button
            title="Actualizar contraseña"
            icon="checkCircle"
            onPress={onReset}
            loading={reset.isPending}
            style={{ marginTop: theme.spacing.md }}
          />
        </>
      ) : null}

      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
