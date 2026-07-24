import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppText, Avatar, Button, Input, Screen, useToast } from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useCurrentUserId, useUpdateProfile, useUser } from '@/hooks/useProfile';
import { pickFromLibrary } from '@/lib/imagePicker';
import { uploadImage } from '@/lib/upload';
import { profileSchema, type ProfileForm } from '@/lib/validation';
import {
  FACE_TYPE_LABELS,
  FACE_TYPE_OPTIONS,
  HAIR_TYPE_LABELS,
  HAIR_TYPE_OPTIONS,
  type FaceType,
  type HairType,
} from '@/types';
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
  const [hairType, setHairType] = useState<HairType | undefined>(user?.hairType);
  const [faceType, setFaceType] = useState<FaceType | undefined>(user?.faceType);
  const [uploading, setUploading] = useState(false);

  const { control, handleSubmit } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name ?? '', phone: user?.phone ?? '' },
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
      const phone = values.phone?.trim();
      await update.mutateAsync({
        name: values.name.trim(),
        ...(phone ? { phone } : {}),
        ...(avatar ? { avatar } : {}),
        ...(hairType ? { hairType } : {}),
        ...(faceType ? { faceType } : {}),
      });
      toast.showSuccess('Perfil actualizado.');
      router.back();
    } catch (e) {
      toast.showError(e);
    }
  });

  return (
    <Screen scroll keyboardAvoiding>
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
          <Input label="Teléfono" value={value} onChangeText={onChange} onBlur={onBlur} keyboardType="phone-pad" error={fieldState.error?.message} />
        )}
      />

      <AppText variant="label" muted style={{ marginTop: theme.spacing.md, marginBottom: theme.spacing.sm }}>
        Tipo de cabello
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {HAIR_TYPE_OPTIONS.map((h) => (
          <Pressable
            key={h}
            style={[styles.optionPill, hairType === h && styles.optionPillActive]}
            onPress={() => setHairType((cur) => (cur === h ? undefined : h))}
          >
            <AppText color={hairType === h ? theme.colors.primary : theme.colors.text}>{HAIR_TYPE_LABELS[h]}</AppText>
          </Pressable>
        ))}
      </View>

      <AppText variant="label" muted style={{ marginTop: theme.spacing.md, marginBottom: theme.spacing.sm }}>
        Tipo de rostro
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {FACE_TYPE_OPTIONS.map((f) => (
          <Pressable
            key={f}
            style={[styles.optionPill, faceType === f && styles.optionPillActive]}
            onPress={() => setFaceType((cur) => (cur === f ? undefined : f))}
          >
            <AppText color={faceType === f ? theme.colors.primary : theme.colors.text}>{FACE_TYPE_LABELS[f]}</AppText>
          </Pressable>
        ))}
      </View>

      <Button title="Guardar cambios" onPress={onSave} loading={update.isPending} style={{ marginTop: theme.spacing.xl }} />
      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
