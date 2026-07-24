import React, { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import {
  AppText,
  Avatar,
  Button,
  Card,
  Icon,
  Input,
  Screen,
  SectionHeader,
  SkeletonList,
  useToast,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useLogout } from '@/hooks/useAuth';
import { useUpdateProfile, useUser } from '@/hooks/useProfile';
import {
  useAddPortfolio,
  useBarberPortfolioData,
  useBarberScheduleData,
  useMyBarberProfile,
  useRemovePortfolio,
  useUpdateBarberProfile,
  useUpdateSchedule,
} from '@/hooks/useBarberDashboard';
import { ScheduleEditor, scheduleError } from '@/features/barber/ScheduleEditor';
import { pickFromLibrary } from '@/lib/imagePicker';
import { uploadImage } from '@/lib/upload';
import { qk } from '@/lib/queryKeys';
import type { ScheduleItemDto } from '@/types';
import { makeBarberStyles } from '@/styles/barber.styles';

export default function BarberProfileScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeBarberStyles);
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const qc = useQueryClient();

  // Fuente fiable del perfil de barbero (trae barber._id y user poblado).
  const profile = useMyBarberProfile();
  const barber = profile.data;
  const barberId = barber?._id;
  const userId = barber?.user?._id;

  // El User completo aporta el teléfono (no viene en barber.user).
  const fullUser = useUser(userId);

  const portfolio = useBarberPortfolioData(barberId);
  const schedule = useBarberScheduleData(barberId);
  const addPortfolio = useAddPortfolio(barberId);
  const removePortfolio = useRemovePortfolio(barberId);
  const updateSchedule = useUpdateSchedule(barberId);
  const updateBarber = useUpdateBarberProfile(barberId);
  const updateAccount = useUpdateProfile();
  const logout = useLogout();

  const [uploading, setUploading] = useState(false);
  const [localSchedule, setLocalSchedule] = useState<ScheduleItemDto[]>([]);

  // --- Cuenta (User) ---
  const [avatar, setAvatar] = useState<string | undefined>();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // --- Perfil profesional (Barber) ---
  const [bio, setBio] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [experience, setExperience] = useState('');

  // Inicializa el formulario cuando llega el perfil.
  useEffect(() => {
    if (!barber) return;
    setAvatar(barber.user?.avatar);
    setName(barber.user?.name ?? '');
    setBio(barber.bio ?? '');
    setSpecialty((barber.specialty ?? []).join(', '));
    setExperience(barber.experience != null ? String(barber.experience) : '');
  }, [barber]);

  useEffect(() => {
    if (fullUser.data?.phone) setPhone(fullUser.data.phone);
  }, [fullUser.data?.phone]);

  // Copia local editable del horario.
  useEffect(() => {
    if (schedule.data) {
      setLocalSchedule(
        schedule.data.map((s) => ({
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
          isAvailable: s.isAvailable ?? true,
        })),
      );
    }
  }, [schedule.data]);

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
      toast.showSuccess('Foto lista. Guarda la cuenta para aplicarla.');
    } catch (e) {
      toast.showError(e);
    } finally {
      setUploading(false);
    }
  };

  const onSaveAccount = async () => {
    if (!name.trim()) {
      toast.show({ message: 'El nombre no puede quedar vacío.' });
      return;
    }
    try {
      await updateAccount.mutateAsync({
        name: name.trim(),
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(avatar ? { avatar } : {}),
      });
      qc.invalidateQueries({ queryKey: qk.barbers.me }); // refresca el encabezado
      toast.showSuccess('Cuenta actualizada.');
    } catch (e) {
      toast.showError(e);
    }
  };

  const onSaveProfessional = async () => {
    const specialtyArr = specialty
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const expTrim = experience.trim();
    const expNum = expTrim ? Number(expTrim) : undefined;
    if (expNum !== undefined && (Number.isNaN(expNum) || expNum < 0)) {
      toast.show({ message: 'La experiencia debe ser un número de años válido.' });
      return;
    }
    try {
      await updateBarber.mutateAsync({
        bio: bio.trim(),
        specialty: specialtyArr,
        ...(expNum !== undefined ? { experience: expNum } : {}),
      });
      toast.showSuccess('Perfil profesional actualizado.');
    } catch (e) {
      toast.showError(e);
    }
  };

  const onAddPhoto = async () => {
    const { uri, permissionDenied } = await pickFromLibrary(false);
    if (permissionDenied) {
      toast.show({ message: 'Concede acceso a tus fotos para subir al portafolio.' });
      return;
    }
    if (!uri) return;
    setUploading(true);
    try {
      const result = await uploadImage(uri, 'portfolio');
      await addPortfolio.mutateAsync(result.url);
      toast.showSuccess('Foto agregada al portafolio.');
    } catch (e) {
      toast.showError(e);
    } finally {
      setUploading(false);
    }
  };

  const confirmRemovePhoto = (uri: string) => {
    Alert.alert('Quitar foto', '¿Eliminar esta foto de tu portafolio?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: async () => {
          try {
            await removePortfolio.mutateAsync(uri);
            toast.showSuccess('Foto eliminada del portafolio.');
          } catch (e) {
            toast.showError(e);
          }
        },
      },
    ]);
  };

  const onSaveSchedule = async () => {
    const err = scheduleError(localSchedule);
    if (err) {
      toast.show({ message: err });
      return;
    }
    try {
      await updateSchedule.mutateAsync(localSchedule);
      toast.showSuccess('Horario actualizado.');
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Screen scroll padded={false} edges={['bottom']} keyboardAvoiding gradient>
      <View style={styles.heroWrap}>
        <LinearGradient
          colors={theme.gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.heroGrad, { paddingTop: insets.top + theme.spacing.lg }]}
        >
          {/* Decoración premium */}
          <View style={styles.heroFrame} pointerEvents="none" />
          <View style={styles.heroGlow} pointerEvents="none" />
          <View style={styles.heroGlow2} pointerEvents="none" />
          <View style={styles.heroLine} pointerEvents="none" />

          <Pressable style={styles.avatarWrap} onPress={onPickAvatar} disabled={uploading}>
            <Avatar uri={avatar} name={name || barber?.user?.name} size={92} ring />
            <View style={styles.editBadge}>
              <Icon name={uploading ? 'clock' : 'camera'} size={15} color={theme.colors.onPrimary} />
            </View>
          </Pressable>
          <AppText variant="title" style={{ marginTop: theme.spacing.md }}>
            {name || barber?.user?.name || 'Barbero'}
          </AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
            <Icon name="star" size={14} color={theme.colors.primary} />
            <AppText variant="caption" color={theme.colors.primary} weight="semibold">
              {barber?.rating?.toFixed(1) ?? '—'}
            </AppText>
            <AppText variant="caption" muted>
              · {barber?.totalReviews ?? 0} reseñas
            </AppText>
          </View>
        </LinearGradient>
      </View>

      <View style={styles.content}>
        {profile.isLoading ? (
          <SkeletonList count={3} />
        ) : profile.isError ? (
          <Card>
            <AppText weight="semibold">No pudimos cargar tu perfil</AppText>
            <AppText variant="caption" muted style={{ marginTop: 4 }}>
              Verifica tu conexión e inténtalo de nuevo.
            </AppText>
            <Button title="Reintentar" variant="secondary" icon="refresh" onPress={() => profile.refetch()} style={{ marginTop: theme.spacing.md }} />
          </Card>
        ) : (
          <>
            {/* --- Cuenta --- */}
            <SectionHeader title="Cuenta" icon="person" />
            <Input label="Nombre" value={name} onChangeText={setName} autoCapitalize="words" />
            <Input label="Teléfono" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="Opcional" />
            <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
              Correo (no editable)
            </AppText>
            <View style={styles.readonlyField}>
              <AppText muted>{barber?.user?.email ?? fullUser.data?.email ?? '—'}</AppText>
            </View>
            <Button
              title="Guardar cuenta"
              icon="check"
              loading={updateAccount.isPending}
              onPress={onSaveAccount}
              style={{ marginTop: theme.spacing.md }}
            />

            {/* --- Perfil profesional --- */}
            <View style={{ marginTop: theme.spacing.xl }}>
              <SectionHeader title="Perfil profesional" icon="scissors" />
              <Input
                label="Biografía"
                value={bio}
                onChangeText={setBio}
                multiline
                placeholder="Cuéntales a los clientes sobre ti"
                style={{ height: 90, textAlignVertical: 'top' }}
              />
              <Input
                label="Especialidades"
                value={specialty}
                onChangeText={setSpecialty}
                placeholder="fade, barba, diseño"
                autoCapitalize="none"
              />
              <AppText variant="caption" muted style={{ marginTop: -theme.spacing.sm, marginBottom: theme.spacing.md }}>
                Sepáralas con comas.
              </AppText>
              <Input
                label="Años de experiencia"
                value={experience}
                onChangeText={setExperience}
                keyboardType="number-pad"
                placeholder="0"
              />
              <Button
                title="Guardar perfil"
                icon="check"
                loading={updateBarber.isPending}
                onPress={onSaveProfessional}
                style={{ marginTop: theme.spacing.md }}
              />
            </View>

            {/* --- Portafolio --- */}
            <View style={{ marginTop: theme.spacing.xl }}>
              <SectionHeader title="Portafolio" icon="images" />
              {(portfolio.data?.length ?? 0) > 0 ? (
                <View style={[styles.portfolioGrid, { marginBottom: theme.spacing.md }]}>
                  {(portfolio.data ?? []).map((uri, i) => (
                    <View key={i} style={styles.portfolioCell}>
                      <Image source={{ uri }} style={styles.portfolioImg} contentFit="cover" />
                      <Pressable
                        style={styles.portfolioRemove}
                        hitSlop={6}
                        onPress={() => confirmRemovePhoto(uri)}
                        accessibilityRole="button"
                        accessibilityLabel="Quitar foto del portafolio"
                      >
                        <Icon name="trash" size={14} color="#fff" />
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : (
                <AppText variant="caption" muted style={{ marginBottom: theme.spacing.md }}>
                  Agrega fotos de tus trabajos para que los clientes te conozcan.
                </AppText>
              )}
              <Button title="Agregar foto" icon="add" variant="secondary" loading={uploading} onPress={onAddPhoto} />
            </View>

            {/* --- Horario --- */}
            <View style={{ marginTop: theme.spacing.xl }}>
              <SectionHeader title="Horario" icon="clock" />
              <AppText variant="caption" muted style={{ marginBottom: theme.spacing.sm }}>
                Activa los días y define uno o varios tramos (el hueco entre tramos es tu descanso).
                Sin horario no ofrecerás citas.
              </AppText>
              <ScheduleEditor value={localSchedule} onChange={setLocalSchedule} />
              <Button
                title="Guardar horario"
                icon="check"
                loading={updateSchedule.isPending}
                onPress={onSaveSchedule}
                style={{ marginTop: theme.spacing.md }}
              />
            </View>

            <Button
              title="Cerrar sesión"
              variant="ghost"
              icon="logout"
              loading={logout.isPending}
              onPress={() => logout.mutateAsync().catch((e) => toast.showError(e))}
              style={{ marginTop: theme.spacing.xl }}
            />
          </>
        )}
      </View>
    </Screen>
  );
}
