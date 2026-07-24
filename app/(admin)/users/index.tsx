import React, { useState } from 'react';
import { Alert, Modal, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  ChipGroup,
  EmptyState,
  Icon,
  IconButton,
  Input,
  Skeleton,
  useToast,
} from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme, useThemedStyles } from '@/theme';
import {
  useAdminBlockUser,
  useAdminChangeRole,
  useAdminUsers,
  useCreateUser,
  useDeleteUser,
} from '@/hooks/useAdmin';
import type { Role, User } from '@/types';
import { makeAppointmentsStyles } from '@/styles/appointments.styles';

const ROLE_LABELS: Record<Role, string> = { client: 'Cliente', barber: 'Barbero', admin: 'Admin' };
const ROLES: Role[] = ['client', 'barber', 'admin'];
const LIMIT = 20;

export default function AdminUsersList() {
  const theme = useTheme();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminUsers(page, LIMIT);
  const [selected, setSelected] = useState<User | null>(null);
  const [creating, setCreating] = useState(false);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / LIMIT)) : 1;

  return (
    <AdminScreen
      title="Usuarios"
      subtitle={data ? `${data.total} en total` : ''}
      onBack={() => router.back()}
      right={<IconButton icon="add" variant="soft" size={40} onPress={() => setCreating(true)} />}
    >
      {isLoading ? (
        <Skeleton height={72} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState icon="person" title="Sin usuarios" />
      ) : (
        <>
          {data.items.map((u) => (
            <Card key={u._id} style={{ marginBottom: theme.spacing.sm }} onPress={() => setSelected(u)}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
                <Avatar uri={u.avatar} name={u.name} size={44} />
                <View style={{ flex: 1 }}>
                  <AppText variant="body" weight="semibold">
                    {u.name}
                  </AppText>
                  <AppText variant="caption" muted numberOfLines={1}>
                    {u.email}
                  </AppText>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Badge label={ROLE_LABELS[u.role]} tone={u.role === 'admin' ? 'primary' : 'neutral'} />
                  {u.isBlocked ? <Badge label="Bloqueado" tone="danger" icon="ban" /> : null}
                </View>
              </View>
            </Card>
          ))}

          {/* Paginación */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: theme.spacing.md }}>
            <Button title="Anterior" icon="chevronBack" size="sm" variant="secondary" fullWidth={false} disabled={page <= 1} onPress={() => setPage((p) => Math.max(1, p - 1))} />
            <AppText variant="caption" muted>
              Página {page} de {totalPages}
            </AppText>
            <Button title="Siguiente" iconRight="chevronRight" size="sm" variant="secondary" fullWidth={false} disabled={page >= totalPages} onPress={() => setPage((p) => p + 1)} />
          </View>
        </>
      )}

      <UserActionsModal user={selected} onClose={() => setSelected(null)} />
      <CreateUserModal visible={creating} onClose={() => setCreating(false)} />
    </AdminScreen>
  );
}

function CreateUserModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAppointmentsStyles);
  const toast = useToast();
  const create = useCreateUser();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Role>('client');

  const reset = () => {
    setName('');
    setEmail('');
    setPassword('');
    setPhone('');
    setRole('client');
  };

  const onSubmit = async () => {
    if (!name.trim()) return toast.show({ message: 'Ingresa el nombre.' });
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return toast.show({ message: 'Correo inválido.' });
    if (password.length < 6) return toast.show({ message: 'La contraseña debe tener al menos 6 caracteres.' });
    try {
      await create.mutateAsync({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
      });
      toast.showSuccess('Usuario creado.');
      reset();
      onClose();
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
          <AppText variant="subtitle" style={{ marginBottom: theme.spacing.lg }}>
            Nuevo usuario
          </AppText>
          <Input label="Nombre" value={name} onChangeText={setName} autoCapitalize="words" />
          <Input label="Correo" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Input label="Contraseña" value={password} onChangeText={setPassword} secure hint="Mínimo 6 caracteres" />
          <Input label="Teléfono" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="Opcional" />

          <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
            Rol
          </AppText>
          <ChipGroup>
            {ROLES.map((r) => (
              <Chip key={r} label={ROLE_LABELS[r]} selected={role === r} onPress={() => setRole(r)} />
            ))}
          </ChipGroup>
          {role === 'barber' ? (
            <AppText variant="caption" muted style={{ marginTop: theme.spacing.sm }}>
              Se creará su perfil de barbero vacío; deberá completar su horario para ofrecer citas.
            </AppText>
          ) : null}

          <Button title="Crear usuario" icon="check" loading={create.isPending} onPress={onSubmit} style={{ marginTop: theme.spacing.lg }} />
          <Button title="Cancelar" variant="ghost" onPress={onClose} style={{ marginTop: theme.spacing.sm }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function UserActionsModal({ user, onClose }: { user: User | null; onClose: () => void }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAppointmentsStyles);
  const toast = useToast();
  const changeRole = useAdminChangeRole();
  const block = useAdminBlockUser();
  const remove = useDeleteUser();

  const setRole = async (role: Role) => {
    if (!user || user.role === role) return;
    try {
      await changeRole.mutateAsync({ id: user._id, role });
      toast.showSuccess(
        role === 'barber'
          ? 'Rol actualizado. Se creó su perfil de barbero (debe completar su horario).'
          : 'Rol actualizado.',
      );
      onClose();
    } catch (e) {
      toast.showError(e);
    }
  };

  const toggleBlock = async () => {
    if (!user) return;
    try {
      await block.mutateAsync({ id: user._id, block: !user.isBlocked });
      toast.showSuccess(user.isBlocked ? 'Usuario desbloqueado.' : 'Usuario bloqueado.');
      onClose();
    } catch (e) {
      toast.showError(e);
    }
  };

  const onDelete = () => {
    if (!user) return;
    Alert.alert('Eliminar usuario', `¿Eliminar a ${user.name}? Esta acción no se puede deshacer.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await remove.mutateAsync(user._id);
            toast.showSuccess('Usuario eliminado.');
            onClose();
          } catch (e) {
            toast.showError(e);
          }
        },
      },
    ]);
  };

  return (
    <Modal visible={!!user} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
          {user ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, marginBottom: theme.spacing.lg }}>
                <Avatar uri={user.avatar} name={user.name} size={52} />
                <View style={{ flex: 1 }}>
                  <AppText variant="subtitle">{user.name}</AppText>
                  <AppText variant="caption" muted>
                    {user.email}
                  </AppText>
                </View>
              </View>

              <AppText variant="label" muted style={{ marginBottom: theme.spacing.sm }}>
                Rol
              </AppText>
              <ChipGroup>
                {ROLES.map((r) => (
                  <Chip key={r} label={ROLE_LABELS[r]} selected={user.role === r} onPress={() => setRole(r)} />
                ))}
              </ChipGroup>

              <Button
                title={user.isBlocked ? 'Desbloquear' : 'Bloquear'}
                icon={user.isBlocked ? 'checkCircle' : 'ban'}
                variant="secondary"
                loading={block.isPending}
                onPress={toggleBlock}
                style={{ marginTop: theme.spacing.lg }}
              />
              <Button title="Eliminar usuario" icon="trash" variant="danger" loading={remove.isPending} onPress={onDelete} style={{ marginTop: theme.spacing.sm }} />
              <Button title="Cerrar" variant="ghost" onPress={onClose} style={{ marginTop: theme.spacing.sm }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: theme.spacing.md }}>
                <Icon name="warning" size={13} color={theme.colors.textMuted} />
                <AppText variant="caption" muted style={{ flex: 1 }}>
                  Al cambiar a “Barbero”, el barbero aparecerá en Reservar y en el chat.
                </AppText>
              </View>
            </>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
