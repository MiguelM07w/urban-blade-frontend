import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AppText,
  BackHeader,
  Button,
  Card,
  Icon,
  Screen,
  Select,
  type SelectOption,
  Skeleton,
  useToast,
} from '@/components';
import { useTheme, useThemedStyles } from '@/theme';
import { useBarbers, useServices } from '@/hooks/useCatalog';
import { useJoinQueue, useLeaveQueue, useMyQueue } from '@/hooks/useQueue';
import { barberLabel, isActiveStatus, resolveService, waitLabel } from '@/features/queue/utils';
import { formatDuration } from '@/lib/format';
import { makeQueueStyles } from '@/styles/queue.styles';

const STEPS: Array<{ icon: string; title: string; text: string }> = [
  { icon: '1', title: 'Únete a la fila', text: 'Elige tu servicio y, si quieres, un barbero.' },
  { icon: '2', title: 'Espera donde quieras', text: 'No hace falta quedarte sentado: sal a dar una vuelta.' },
  { icon: '3', title: 'Te avisamos', text: 'Recibes una notificación cuando tu turno se acerca.' },
];

export default function QueueScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeQueueStyles);
  const toast = useToast();

  const myQueue = useMyQueue();
  const services = useServices();
  const barbers = useBarbers();
  const join = useJoinQueue();
  const leave = useLeaveQueue();

  const [serviceId, setServiceId] = useState<string | undefined>();
  const [barberId, setBarberId] = useState<string | undefined>(); // undefined = cualquiera

  const entry = myQueue.data ?? null;
  const active = !!entry && isActiveStatus(entry.status);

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

  const onJoin = async () => {
    if (!serviceId) return;
    try {
      await join.mutateAsync({ service: serviceId, ...(barberId ? { barber: barberId } : {}) });
      toast.showSuccess('¡Estás en la fila! Te avisaremos cuando se acerque tu turno.');
    } catch (e) {
      toast.showError(e);
    }
  };

  const onLeave = async () => {
    if (!entry) return;
    try {
      await leave.mutateAsync(entry.id);
      toast.showSuccess('Saliste de la fila.');
      setServiceId(undefined);
      setBarberId(undefined);
    } catch (e) {
      toast.showError(e);
    }
  };

  if (myQueue.isLoading) {
    return (
      <Screen scroll>
        <BackHeader title="Fila virtual" />
        <Skeleton height={220} radius={theme.radius.xl} />
      </Screen>
    );
  }

  // ── Estado: ya estás en la fila ──
  if (active && entry) {
    const svc = resolveService(entry, services.data);
    const called = entry.status === 'llamado';
    return (
      <Screen scroll>
        <BackHeader title="Fila virtual" />
        <View style={styles.statusCard}>
          <LinearGradient
            colors={theme.gradients.hero}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <View style={styles.heroFrame} pointerEvents="none" />
          <View style={styles.statusGlow} pointerEvents="none" />

          {called ? (
            <View style={styles.calledBanner}>
              <Icon name="checkCircle" size={22} color={theme.colors.onPrimary} />
              <View style={{ flex: 1 }}>
                <AppText weight="bold" color={theme.colors.onPrimary}>
                  ¡Es tu turno!
                </AppText>
                <AppText variant="caption" color={theme.colors.onPrimary}>
                  Acércate con tu barbero. Tienes ~10 min antes de perder el turno.
                </AppText>
              </View>
            </View>
          ) : (
            <>
              <AppText variant="caption" muted align="center" style={{ marginBottom: theme.spacing.md }}>
                Estás en la fila
              </AppText>
              <View style={styles.ring}>
                <AppText style={{ fontSize: 46, lineHeight: 50, fontFamily: theme.fonts.heading, color: theme.colors.primary }}>
                  {entry.position}
                </AppText>
                <AppText variant="caption" muted style={styles.ringLabel}>
                  tu lugar
                </AppText>
              </View>
              <View style={styles.statusPill}>
                <Icon name="clock" size={15} color={theme.colors.primary} />
                <AppText weight="semibold" color={theme.colors.primary}>
                  {waitLabel(entry.estimatedWaitMinutes)} de espera
                </AppText>
              </View>
            </>
          )}

          <View style={styles.divider} />

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Icon name="scissors" size={14} color={theme.colors.textMuted} />
            <AppText variant="caption" muted>
              {svc ? `${svc.name} · ${formatDuration(svc.duration)}` : 'Servicio'}
            </AppText>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 6 }}>
            <Icon name="person" size={14} color={theme.colors.textMuted} />
            <AppText variant="caption" muted>
              {barberLabel(entry, barbers.data)}
            </AppText>
          </View>

          <View style={styles.heroLine} pointerEvents="none" />
        </View>

        <View style={styles.infoCard}>
          <Icon name="navigate" size={18} color={theme.colors.primary} />
          <AppText variant="caption" muted style={{ flex: 1 }}>
            Se actualiza sola. Puedes salir a dar una vuelta: te avisaremos por notificación.
          </AppText>
        </View>

        <Button
          title="Salir de la fila"
          variant="ghost"
          icon="close"
          onPress={onLeave}
          loading={leave.isPending}
          style={{ marginTop: theme.spacing.lg }}
        />
        <View style={{ height: theme.spacing.xxl }} />
      </Screen>
    );
  }

  // ── Estado: no estás en la fila → unirse ──
  return (
    <Screen scroll>
      <BackHeader title="Fila virtual" />
      <View style={styles.introRow}>
        <View style={styles.introIcon}>
          <Icon name="pending" size={26} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="caption" muted>
            ¿Llegaste sin cita? Toma tu turno aquí.
          </AppText>
        </View>
      </View>

      {entry?.status === 'expirado' ? (
        <View style={[styles.lostBanner, { marginBottom: theme.spacing.lg }]}>
          <Icon name="warning" size={20} color={theme.colors.warning} />
          <AppText variant="caption" style={{ flex: 1 }}>
            Perdiste tu turno anterior por no presentarte a tiempo. Puedes volver a unirte.
          </AppText>
        </View>
      ) : null}

      {/* Cómo funciona */}
      <Card style={styles.stepsCard}>
        {STEPS.map((s) => (
          <View key={s.icon} style={styles.stepRow}>
            <View style={styles.stepNum}>
              <AppText weight="bold" color={theme.colors.onPrimary}>
                {s.icon}
              </AppText>
            </View>
            <View style={{ flex: 1 }}>
              <AppText weight="semibold">{s.title}</AppText>
              <AppText variant="caption" muted>
                {s.text}
              </AppText>
            </View>
          </View>
        ))}
      </Card>

      {/* Formulario */}
      <View style={{ marginTop: theme.spacing.xl }}>
        <Select
          label="Servicio"
          placeholder="Elige un servicio"
          leftIcon="scissors"
          value={serviceId}
          options={serviceOptions}
          onChange={setServiceId}
        />
        <Select
          label="Barbero (opcional)"
          placeholder="Cualquiera disponible"
          leftIcon="person"
          value={barberId ?? ''}
          options={barberOptions}
          onChange={(v) => setBarberId(v || undefined)}
        />
      </View>

      <Button
        title="Unirme a la fila"
        icon="pending"
        onPress={onJoin}
        loading={join.isPending}
        disabled={!serviceId}
        style={{ marginTop: theme.spacing.sm }}
      />
      <View style={{ height: theme.spacing.xxl }} />
    </Screen>
  );
}
