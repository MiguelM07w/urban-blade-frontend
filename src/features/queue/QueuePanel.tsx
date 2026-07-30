import React, { useMemo, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import {
  AppText,
  Button,
  Card,
  EmptyState,
  Icon,
  IconButton,
  Input,
  Select,
  type SelectOption,
  Skeleton,
  useToast,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useAuthStore } from '@/stores/auth.store';
import { useBarbers, useServices } from '@/hooks/useCatalog';
import {
  useCallQueue,
  useJoinQueue,
  useLeaveQueue,
  useQueueList,
  useServeQueue,
} from '@/hooks/useQueue';
import { barberLabel, clientLabel, isGuest, resolveService, waitLabel } from './utils';
import { WalkInModal, type WalkInPrefill } from '@/features/walkin/WalkInModal';
import { QUEUE_STATUS_LABELS, type QueueEntry } from '@/types';
import { formatDuration } from '@/lib/format';
import { makeQueueStyles } from '@/styles/queue.styles';

/** Panel del staff (barbero/admin): ver la fila, llamar/atender y agregar walk-ins. */
export function QueuePanel({ showHeader = true }: { showHeader?: boolean }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeQueueStyles);
  const toast = useToast();
  const role = useAuthStore((s) => s.user?.role);

  const list = useQueueList();
  const services = useServices();
  const barbers = useBarbers();
  const call = useCallQueue();
  const served = useServeQueue();
  const leave = useLeaveQueue();
  const join = useJoinQueue();

  const [showAdd, setShowAdd] = useState(false);
  const [serviceId, setServiceId] = useState<string | undefined>();
  const [barberId, setBarberId] = useState<string | undefined>();
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInPrefill, setWalkInPrefill] = useState<WalkInPrefill | undefined>();

  // "¿Quién atendió?" — solo cuando el admin marca atendido una entrada "cualquiera"
  // (sin barbero fijo): el ticket necesita un barbero concreto.
  const [servePrompt, setServePrompt] = useState<QueueEntry | null>(null);
  const [servePromptBarber, setServePromptBarber] = useState<string | undefined>();

  const openWalkIn = (prefill?: WalkInPrefill) => {
    setWalkInPrefill(prefill);
    setWalkInOpen(true);
  };

  const entries = list.data ?? [];

  const serviceOptions = useMemo<SelectOption[]>(
    () =>
      (services.data ?? []).map((s) => ({
        label: s.name,
        value: s._id,
        sublabel: formatDuration(s.duration),
        icon: 'scissors',
      })),
    [services.data],
  );
  const barberOptions = useMemo<SelectOption[]>(
    () => [
      { label: 'Cualquiera disponible', value: '', sublabel: 'El primero que se desocupe', icon: 'person' },
      ...(barbers.data ?? []).map((b) => ({
        label: b.user?.name ?? 'Barbero',
        value: b._id,
        sublabel: b.specialty?.join(' · ') || undefined,
        icon: 'razor' as const,
      })),
    ],
    [barbers.data],
  );
  // Para el prompt "¿quién atendió?" no se ofrece "cualquiera": hace falta un barbero concreto.
  const concreteBarberOptions = useMemo<SelectOption[]>(
    () =>
      (barbers.data ?? []).map((b) => ({
        label: b.user?.name ?? 'Barbero',
        value: b._id,
        sublabel: b.specialty?.join(' · ') || undefined,
        icon: 'razor' as const,
      })),
    [barbers.data],
  );

  const runAction = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn();
      toast.showSuccess(ok);
    } catch (e) {
      toast.showError(e);
    }
  };

  // Marcar atendido: NO cobra — genera un ticket pendiente que cobra el admin después.
  const onMarkServed = (entry: QueueEntry) => {
    const needsBarber = role === 'admin' && !entry.barber;
    if (needsBarber) {
      setServePromptBarber(undefined);
      setServePrompt(entry);
      return;
    }
    runAction(
      () => served.mutateAsync({ id: entry.id }),
      'Cliente atendido. Ticket pendiente de cobro por el admin.',
    );
  };

  const confirmServeWithBarber = async () => {
    if (!servePrompt || !servePromptBarber) return;
    try {
      await served.mutateAsync({ id: servePrompt.id, barberId: servePromptBarber });
      toast.showSuccess('Cliente atendido. Ticket pendiente de cobro por el admin.');
      setServePrompt(null);
    } catch (e) {
      toast.showError(e);
    }
  };

  const onAdd = async () => {
    if (!serviceId || !guestName.trim()) return;
    try {
      await join.mutateAsync({
        service: serviceId,
        guestName: guestName.trim(),
        ...(guestPhone.trim() ? { guestPhone: guestPhone.trim() } : {}),
        ...(barberId ? { barber: barberId } : {}),
      });
      toast.showSuccess('Walk-in agregado a la fila.');
      setServiceId(undefined);
      setBarberId(undefined);
      setGuestName('');
      setGuestPhone('');
      setShowAdd(false);
    } catch (e) {
      toast.showError(e);
    }
  };

  return (
    <View>
      {/* Encabezado (opcional: el admin ya provee su propio título) */}
      {showHeader ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <AppText variant="title">Fila virtual</AppText>
            <AppText variant="caption" muted>
              {entries.length} {entries.length === 1 ? 'persona' : 'personas'} esperando
            </AppText>
          </View>
          <IconButton icon="refresh" onPress={() => list.refetch()} />
        </View>
      ) : (
        <AppText variant="caption" muted>
          {entries.length} {entries.length === 1 ? 'persona' : 'personas'} esperando
        </AppText>
      )}

      {/* Acciones del staff: registrar atención directa (walk-in) o agregar a la fila de espera */}
      {!showAdd ? (
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
          <Button
            title="Registrar"
            icon="doubleCheck"
            size="sm"
            fullWidth={false}
            style={{ flex: 1 }}
            onPress={() => openWalkIn(undefined)}
          />
          <Button
            title="A la fila"
            icon="add"
            variant="secondary"
            size="sm"
            fullWidth={false}
            style={{ flex: 1 }}
            onPress={() => setShowAdd(true)}
          />
        </View>
      ) : (
        <Card style={{ marginTop: theme.spacing.md }}>
          <View style={styles.formHeader}>
            <View style={styles.formIcon}>
              <Icon name="pending" size={20} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">Nuevo walk-in</AppText>
              <AppText variant="caption" muted>
                Registra a quien llegó sin cita
              </AppText>
            </View>
          </View>

          <View style={styles.formDivider} />

          <Select
            label="Servicio"
            placeholder="Elige un servicio"
            leftIcon="scissors"
            value={serviceId}
            options={serviceOptions}
            onChange={setServiceId}
          />
          <Select
            label="Barbero"
            placeholder="Cualquiera disponible"
            leftIcon="person"
            value={barberId ?? ''}
            options={barberOptions}
            onChange={(v) => setBarberId(v || undefined)}
          />
          <Input
            label="Nombre del invitado"
            placeholder="Ej. Juan Pérez"
            leftIcon="person"
            value={guestName}
            onChangeText={setGuestName}
          />
          <Input
            label="Teléfono (opcional)"
            placeholder="+506..."
            leftIcon="phone"
            value={guestPhone}
            onChangeText={setGuestPhone}
            keyboardType="phone-pad"
          />

          <Button
            title="Agregar a la fila"
            icon="pending"
            onPress={onAdd}
            loading={join.isPending}
            disabled={!serviceId || !guestName.trim()}
            style={{ marginTop: theme.spacing.xs }}
          />
          <Button
            title="Cancelar"
            variant="ghost"
            onPress={() => setShowAdd(false)}
            style={{ marginTop: theme.spacing.sm }}
          />
        </Card>
      )}

      {/* Lista */}
      <View style={{ marginTop: theme.spacing.lg }}>
        {list.isLoading ? (
          <Skeleton height={80} radius={theme.radius.lg} />
        ) : entries.length === 0 ? (
          <EmptyState
            icon="pending"
            title="Fila vacía"
            message="Cuando alguien llegue sin cita y se una, aparecerá aquí en orden."
          />
        ) : (
          <Card>
            {entries.map((entry, i) => {
              const called = entry.status === 'llamado';
              const svc = resolveService(entry, services.data);
              return (
                <View key={entry.id}>
                  {i > 0 ? <View style={styles.rowSep} /> : null}
                  <View style={styles.queueRow}>
                    <View style={[styles.posBadge, called && styles.posBadgeCalled]}>
                      <AppText weight="bold" color={called ? theme.colors.onPrimary : theme.colors.primary}>
                        {entry.position}
                      </AppText>
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText weight="semibold" numberOfLines={1}>
                        {clientLabel(entry)}
                      </AppText>
                      {isGuest(entry) ? (
                        <View style={styles.guestTag}>
                          <AppText variant="caption" muted>
                            Invitado{entry.guestPhone ? ` · ${entry.guestPhone}` : ''}
                          </AppText>
                        </View>
                      ) : null}
                      <AppText variant="caption" muted numberOfLines={1}>
                        {(svc ? `${svc.name} · ${formatDuration(svc.duration)}` : 'Servicio')} ·{' '}
                        {barberLabel(entry, barbers.data)}
                      </AppText>
                      <AppText
                        variant="caption"
                        color={called ? theme.colors.primary : theme.colors.textMuted}
                        weight={called ? 'semibold' : undefined}
                      >
                        {QUEUE_STATUS_LABELS[entry.status]} · {waitLabel(entry.estimatedWaitMinutes)}
                      </AppText>
                    </View>
                  </View>

                  <View style={styles.rowActions}>
                    {entry.status === 'esperando' ? (
                      <Button
                        title="Llamar"
                        size="sm"
                        icon="bell"
                        fullWidth={false}
                        loading={call.isPending && call.variables === entry.id}
                        onPress={() => runAction(() => call.mutateAsync(entry.id), 'Cliente llamado.')}
                      />
                    ) : null}
                    {entry.status === 'llamado' ? (
                      <Button
                        title="Atendido"
                        size="sm"
                        icon="check"
                        fullWidth={false}
                        loading={served.isPending && served.variables?.id === entry.id}
                        onPress={() => onMarkServed(entry)}
                      />
                    ) : null}
                    <Button
                      title="Quitar"
                      size="sm"
                      variant="ghost"
                      icon="trash"
                      fullWidth={false}
                      loading={leave.isPending && leave.variables === entry.id}
                      onPress={() => runAction(() => leave.mutateAsync(entry.id), 'Removido de la fila.')}
                    />
                  </View>
                </View>
              );
            })}
          </Card>
        )}
      </View>

      <WalkInModal
        visible={walkInOpen}
        prefill={walkInPrefill}
        onClose={() => setWalkInOpen(false)}
        onDone={() => list.refetch()}
      />

      {/* "¿Quién atendió?" — solo admin + entrada "cualquiera" */}
      <Modal visible={!!servePrompt} transparent animationType="slide" onRequestClose={() => setServePrompt(null)}>
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}
          onPress={() => setServePrompt(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              backgroundColor: theme.colors.surface,
              borderTopLeftRadius: theme.radius.xl,
              borderTopRightRadius: theme.radius.xl,
              padding: theme.spacing.lg,
            }}
          >
            <AppText variant="subtitle" style={{ marginBottom: theme.spacing.xs }}>
              ¿Quién atendió?
            </AppText>
            <AppText variant="caption" muted style={{ marginBottom: theme.spacing.md }}>
              Esta entrada era "cualquiera" — indica el barbero para generar el ticket.
            </AppText>
            <Select
              label="Barbero"
              placeholder="Elige un barbero"
              leftIcon="razor"
              value={servePromptBarber}
              options={concreteBarberOptions}
              onChange={setServePromptBarber}
            />
            <Button
              title="Confirmar"
              icon="check"
              onPress={confirmServeWithBarber}
              loading={served.isPending}
              disabled={!servePromptBarber}
            />
            <Button
              title="Cancelar"
              variant="ghost"
              onPress={() => setServePrompt(null)}
              style={{ marginTop: theme.spacing.sm }}
            />
          </Pressable>
        </Pressable>
      </Modal>

      <View style={{ height: theme.spacing.xxl }} />
    </View>
  );
}
