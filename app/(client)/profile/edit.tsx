import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppText, Avatar, BackHeader, Button, Input, PhoneInput, Screen, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useCurrentUserId, useUpdateProfile, useUser } from '@/hooks/useProfile';
import { pickFromLibrary } from '@/lib/imagePicker';
import { uploadImage } from '@/lib/upload';
import { localPhoneDigits, PHONE_DEFAULT_PREFIX, profileSchema, type ProfileForm } from '@/lib/validation';
import { makeProfileStyles } from '@/styles/profile.styles';

export default function EditProfileScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeProfileStyles);
  const toast = useToast();
  const router = useRouter();
  const userId = useCurrentUserId();
  const { data: user } = useUser(userId);
  const update = useUpdateProfile();

  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);
  const [uploading, setUploading] = useState(false);

  const { control, handleSubmit } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name ?? '', phone: localPhoneDigits(user?.phone) },
  });

  const onPickAvatar = async () => {
    const { uri, permissionDenied } = await pickFromLibrary();
    if (permissionDenied) {
      toast.show({ message: 'Permite el acceso a tus fotos para cambiar tu avatar.' });
      return;
    }
    if (!uri) return;
    setUploading(true);
    try {
      const result = await uploadImage(uri, 'avatars');
      setAvatar(result.url);
      toast.showSuccess('Foto lista. No olvides guardar.');
    } catch (e) {
      toast.showError(e);
    } finally {
      setUploading(false);
    }
  };

  const onSave = handleSubmit(async (values) => {
    try {
      const digits = values.phone?.trim();
      const phone = digits ? `${PHONE_DEFAULT_PREFIX}${digits}` : undefined;
      await update.mutateAsync({
        name: values.name.trim(),
        ...(phone ? { phone } : {}),
        ...(avatar ? { avatar } : {}),
      });
      toast.showSuccess('Perfil actualizado.');
      router.back();
    } catch (e) {
      toast.showError(e);
    }
  });

  return (
    <Screen scroll keyboardAvoiding>
      <BackHeader title="Editar perfil" />

      <View style={{ alignItems: 'center', marginBottom: theme.spacing.xl }}>
        <Pressable style={styles.avatarWrap} onPress={onPickAvatar} disabled={uploading}>
          <Avatar uri={avatar} name={user?.name} size={104} />
          <View style={styles.editBadge}>
            <AppText color={theme.colors.onPrimary}>{uploading ? '…' : '✎'}</AppText>
          </View>
        </Pressable>
        <AppText variant="caption" muted style={{ marginTop: theme.spacing.sm }}>
          Toca para cambiar tu foto
        </AppText>
      </View>

      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value }, fieldState }) => (
          <Input label="Nombre" value={value} onChangeText={onChange} onBlur={onBlur} autoCapitalize="words" error={fieldState.error?.message} />
        )}
      />
      <Controller
        control={control}
        name="phone"
        render={({ field: { onChange, onBlur, value }, fieldState }) => (
          <PhoneInput
            label="Teléfono"
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            error={fieldState.error?.message}
          />
        )}
      />

      <Button title="Guardar cambios" onPress={onSave} loading={update.isPending} style={{ marginTop: theme.spacing.xl }} />

      <Button
        title="Cambiar contraseña"
        variant="ghost"
        icon="lock"
        onPress={() => router.push('/(client)/profile/change-password')}
        style={{ marginTop: theme.spacing.md }}
      />
      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
