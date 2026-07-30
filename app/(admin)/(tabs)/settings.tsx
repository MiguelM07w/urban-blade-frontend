import React, { useEffect, useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import {
  AppText,
  Avatar,
  Button,
  Card,
  Chip,
  ChipGroup,
  Icon,
  Input,
  SectionHeader,
  useToast,
  type IconName,
} from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useLogout, useSession } from '@/hooks/useAuth';
import { useUpdateProfile } from '@/hooks/useProfile';
import { useConfig } from '@/hooks/useConfig';
import { useBroadcast, useUpdateConfig } from '@/hooks/useAdmin';
import { pickFromLibrary } from '@/lib/imagePicker';
import { uploadImage } from '@/lib/upload';
import {
  NOTIFICATION_TYPE_LABELS,
  type NotificationType,
} from '@/types';

// La difusión solo llega a clientes: excluye los tipos internos generados por el
// sistema (aviso al admin, cliente nuevo en la fila del barbero) que no aplican aquí.
const BROADCAST_EXCLUDED: NotificationType[] = ['aviso_admin', 'fila_nuevo_cliente'];
const NOTI_TYPES = (Object.keys(NOTIFICATION_TYPE_LABELS) as NotificationType[]).filter(
  (t) => !BROADCAST_EXCLUDED.includes(t),
);

// Etiquetas cortas + ícono propio para las cápsulas de "Tipo" — las de
// NOTIFICATION_TYPE_LABELS son largas (pensadas para la lista de notificaciones del
// cliente), y con 11 cápsulas de texto largo el wrap quedaba disparejo. Con textos
// cortos y un ícono que las distingue a simple vista, el acomodo se ve ordenado solo.
const BROADCAST_TYPE_META: Partial<Record<NotificationType, { label: string; icon: IconName }>> = {
  recordatorio_cita: { label: 'Recordatorio', icon: 'calendar' },
  confirmacion_reserva: { label: 'Confirmación', icon: 'calendarCheck' },
  cancelacion_cita: { label: 'Cancelación', icon: 'closeCircle' },
  ticket_completado: { label: 'Ticket', icon: 'receipt' },
  lista_de_espera: { label: 'Lista de espera', icon: 'pending' },
  promocion: { label: 'Promoción', icon: 'gift' },
  recordatorio_corte: { label: 'Corte pendiente', icon: 'scissors' },
  doble_check: { label: 'Doble check', icon: 'doubleCheck' },
  alerta_trust_score: { label: 'Trust score', icon: 'warning' },
  nuevo_estilo: { label: 'Nuevo estilo', icon: 'sparkles' },
  nuevo_mensaje: { label: 'Mensaje', icon: 'chatOutline' },
};

export default function AdminSettings() {
  const theme = useTheme();
  const toast = useToast();
  const { user } = useSession();
  const updateAccount = useUpdateProfile();
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const config = useConfig();
  const updateConfig = useUpdateConfig();
  const broadcast = useBroadcast();
  const logout = useLogout();

  const onPickAvatar = async () => {
    const { uri, permissionDenied } = await pickFromLibrary();
    if (permissionDenied) {
      toast.show({ message: 'Permite el acceso a tus fotos para cambiar tu avatar.' });
      return;
    }
    if (!uri) return;
    setUploadingAvatar(true);
    try {
      const result = await uploadImage(uri, 'avatars');
      await updateAccount.mutateAsync({ avatar: result.url });
      toast.showSuccess('Foto de perfil actualizada.');
    } catch (e) {
      toast.showError(e);
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Config
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isOpen, setIsOpen] = useState(true);

  // Broadcast
  const [bTitle, setBTitle] = useState('');
  const [bBody, setBBody] = useState('');
  const [bType, setBType] = useState<NotificationType>('promocion');

  useEffect(() => {
    const c = config.data;
    if (c) {
      setName(c.name ?? '');
      setAddress(c.address ?? '');
      setPhone(c.phone ?? '');
      setEmail(c.email ?? '');
      setIsOpen(c.isOpen ?? true);
    }
  }, [config.data]);

  const onSaveConfig = async () => {
    try {
      await updateConfig.mutateAsync({
        name: name.trim() || undefined,
        address: address.trim() || undefined,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        isOpen,
      });
      toast.showSuccess('Configuración guardada.');
    } catch (e) {
      toast.showError(e);
    }
  };

  const onBroadcast = async () => {
    if (!bTitle.trim() || !bBody.trim()) return toast.show({ message: 'Completa título y mensaje.' });
    try {
      await broadcast.mutateAsync({ title: bTitle.trim(), body: bBody.trim(), type: bType });
      toast.showSuccess('Notificación enviada a todos.');
      setBTitle('');
      setBBody('');
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <AdminScreen title="Ajustes" subtitle="Configuración y avisos">
      {/* Mi cuenta */}
      <Card variant="gradient" style={{ marginBottom: theme.spacing.lg }}>
        <SectionHeader title="Mi cuenta" icon="personOutline" />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          <Pressable onPress={onPickAvatar} disabled={uploadingAvatar} accessibilityRole="button" accessibilityLabel="Cambiar foto de perfil">
            <Avatar uri={user?.avatar} name={user?.name} size={64} ring />
            <View
              style={{
                position: 'absolute',
                right: -2,
                bottom: -2,
                width: 26,
                height: 26,
                borderRadius: 13,
                backgroundColor: theme.colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 2,
                borderColor: theme.colors.surface,
              }}
            >
              <Icon name={uploadingAvatar ? 'clock' : 'camera'} size={13} color={theme.colors.onPrimary} />
            </View>
          </Pressable>
          <View style={{ flex: 1 }}>
            <AppText variant="subtitle" numberOfLines={1}>
              {user?.name ?? 'Admin'}
            </AppText>
            <AppText variant="caption" muted numberOfLines={1}>
              {user?.email}
            </AppText>
            <AppText variant="caption" color={theme.colors.primary} weight="semibold" style={{ marginTop: 4 }}>
              Toca la foto para cambiarla
            </AppText>
          </View>
        </View>
      </Card>

      {/* Config barbería */}
      <Card variant="gradient" style={{ marginBottom: theme.spacing.lg }}>
        <SectionHeader title="Barbería" icon="store" />
        <Input label="Nombre" value={name} onChangeText={setName} autoCapitalize="words" />
        <Input label="Dirección" value={address} onChangeText={setAddress} autoCapitalize="sentences" />
        <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
          <View style={{ flex: 1 }}>
            <Input label="Teléfono" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
          <AppText variant="body">Barbería abierta</AppText>
          <Switch value={isOpen} onValueChange={setIsOpen} trackColor={{ true: theme.colors.primary, false: theme.colors.surfaceAlt }} thumbColor={theme.colors.surface} />
        </View>
        <Button title="Guardar configuración" icon="check" loading={updateConfig.isPending} onPress={onSaveConfig} style={{ marginTop: theme.spacing.md }} />
      </Card>

      {/* Broadcast */}
      <Card variant="gradient" style={{ marginBottom: theme.spacing.lg }}>
        <SectionHeader title="Enviar aviso a todos" icon="bell" />
        <Input label="Título" value={bTitle} onChangeText={setBTitle} autoCapitalize="sentences" />
        <Input label="Mensaje" value={bBody} onChangeText={setBBody} multiline style={{ height: 80, textAlignVertical: 'top' }} autoCapitalize="sentences" />

        <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
          Tipo de aviso
        </AppText>
        <View
          style={{
            padding: theme.spacing.md,
            borderRadius: theme.radius.md,
            borderWidth: 1,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surfaceAlt,
            marginBottom: theme.spacing.sm,
          }}
        >
          <ChipGroup>
            {NOTI_TYPES.map((t) => {
              const meta = BROADCAST_TYPE_META[t];
              return (
                <Chip
                  key={t}
                  label={meta?.label ?? NOTIFICATION_TYPE_LABELS[t]}
                  icon={meta?.icon}
                  selected={bType === t}
                  onPress={() => setBType(t)}
                />
              );
            })}
          </ChipGroup>
        </View>
        <AppText variant="caption" muted style={{ marginBottom: theme.spacing.sm }}>
          Define el ícono con el que el cliente verá el aviso en sus notificaciones.
        </AppText>

        <Button title="Enviar notificación" icon="send" loading={broadcast.isPending} onPress={onBroadcast} style={{ marginTop: theme.spacing.xs }} />
      </Card>

      <Button title="Cerrar sesión" variant="ghost" icon="logout" loading={logout.isPending} onPress={() => logout.mutateAsync().catch((e) => toast.showError(e))} />
      <View style={{ height: theme.spacing.xxl }} />
    </AdminScreen>
  );
}
