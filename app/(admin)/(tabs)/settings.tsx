import React, { useEffect, useState } from 'react';
import { Switch, View } from 'react-native';
import {
  AppText,
  Button,
  Card,
  Chip,
  ChipGroup,
  Input,
  SectionHeader,
  useToast,
} from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme } from '@/theme';
import { useLogout } from '@/hooks/useAuth';
import { useConfig } from '@/hooks/useConfig';
import { useBroadcast, useUpdateConfig } from '@/hooks/useAdmin';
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

export default function AdminSettings() {
  const theme = useTheme();
  const toast = useToast();
  const config = useConfig();
  const updateConfig = useUpdateConfig();
  const broadcast = useBroadcast();
  const logout = useLogout();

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
      {/* Config barbería */}
      <Card style={{ marginBottom: theme.spacing.lg }}>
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
      <Card style={{ marginBottom: theme.spacing.lg }}>
        <SectionHeader title="Enviar aviso a todos" icon="bell" />
        <Input label="Título" value={bTitle} onChangeText={setBTitle} autoCapitalize="sentences" />
        <Input label="Mensaje" value={bBody} onChangeText={setBBody} multiline style={{ height: 80, textAlignVertical: 'top' }} autoCapitalize="sentences" />
        <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
          Tipo
        </AppText>
        <ChipGroup>
          {NOTI_TYPES.map((t) => (
            <Chip key={t} label={NOTIFICATION_TYPE_LABELS[t]} selected={bType === t} onPress={() => setBType(t)} />
          ))}
        </ChipGroup>
        <Button title="Enviar notificación" icon="send" loading={broadcast.isPending} onPress={onBroadcast} style={{ marginTop: theme.spacing.md }} />
      </Card>

      <Button title="Cerrar sesión" variant="ghost" icon="logout" loading={logout.isPending} onPress={() => logout.mutateAsync().catch((e) => toast.showError(e))} />
      <View style={{ height: theme.spacing.xxl }} />
    </AdminScreen>
  );
}
