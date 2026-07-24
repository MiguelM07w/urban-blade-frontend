import React, { useMemo, useState } from 'react';
import { Linking, Modal, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AppText,
  Badge,
  Button,
  Card,
  EmptyState,
  errorMessage,
  Icon,
  Skeleton,
  useToast,
} from '@/components';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { useTheme, useThemedStyles } from '@/theme';
import { useContactMessages, useMarkContactRead } from '@/hooks/useContact';
import { asArray } from '@/lib/collection';
import { formatRelativeTime } from '@/lib/format';
import type { ContactMessage } from '@/types';
import { makeAppointmentsStyles } from '@/styles/appointments.styles';

export default function AdminContactInbox() {
  const theme = useTheme();
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useContactMessages();
  const [selected, setSelected] = useState<ContactMessage | null>(null);

  const items = useMemo(() => {
    // No leídos primero, luego por fecha desc.
    return asArray<ContactMessage>(data)
      .filter((m) => !!m)
      .sort((a, b) => {
        if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [data]);

  const unread = items.filter((m) => !m.isRead).length;

  return (
    <AdminScreen
      title="Mensajes"
      subtitle="Contáctanos"
      onBack={() => router.back()}
      right={unread > 0 ? <Badge label={`${unread} nuevo${unread > 1 ? 's' : ''}`} tone="danger" /> : undefined}
    >
      {isLoading ? (
        <Skeleton height={92} />
      ) : isError ? (
        <EmptyState icon="warning" title="No pudimos cargar los mensajes" message={errorMessage(error)} actionLabel="Reintentar" actionIcon="refresh" onAction={() => refetch()} />
      ) : items.length === 0 ? (
        <EmptyState icon="mail" title="Sin mensajes" message="Aquí verás los mensajes del formulario de contacto." />
      ) : (
        items.map((m) => (
          <Card
            key={m._id}
            onPress={() => setSelected(m)}
            style={{ marginBottom: theme.spacing.md, borderColor: m.isRead ? theme.colors.border : theme.colors.primary }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {!m.isRead ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.primary }} /> : null}
              <AppText weight="semibold" style={{ flex: 1 }} numberOfLines={1}>
                {m.name}
              </AppText>
              <AppText variant="caption" muted>
                {formatRelativeTime(m.createdAt)}
              </AppText>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 }}>
              <Icon name="mail" size={12} color={theme.colors.textMuted} />
              <AppText variant="caption" muted numberOfLines={1}>
                {m.email}
              </AppText>
            </View>
            <AppText variant="body" muted numberOfLines={2} style={{ marginTop: 6 }}>
              {m.message}
            </AppText>
          </Card>
        ))
      )}

      <ContactDetailModal message={selected} onClose={() => setSelected(null)} />
    </AdminScreen>
  );
}

function ContactDetailModal({ message, onClose }: { message: ContactMessage | null; onClose: () => void }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeAppointmentsStyles);
  const toast = useToast();
  const markRead = useMarkContactRead();

  // Al abrir un mensaje no leído, márcalo como leído.
  React.useEffect(() => {
    if (message && !message.isRead) markRead.mutate(message._id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message?._id]);

  const openUrl = (url: string) => Linking.openURL(url).catch(() => toast.show({ message: 'No se pudo abrir la app.' }));

  return (
    <Modal visible={!!message} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
          {message ? (
            <>
              <AppText variant="subtitle">{message.name}</AppText>
              <Pressable onPress={() => openUrl(`mailto:${message.email}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                <Icon name="mail" size={14} color={theme.colors.primary} />
                <AppText variant="caption" color={theme.colors.primary}>
                  {message.email}
                </AppText>
              </Pressable>
              {message.phone ? (
                <Pressable onPress={() => openUrl(`tel:${message.phone}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                  <Icon name="phone" size={14} color={theme.colors.primary} />
                  <AppText variant="caption" color={theme.colors.primary}>
                    {message.phone}
                  </AppText>
                </Pressable>
              ) : null}

              <View style={{ marginTop: theme.spacing.md, padding: theme.spacing.md, borderRadius: theme.radius.md, backgroundColor: theme.colors.surfaceAlt }}>
                <AppText variant="body">{message.message}</AppText>
              </View>

              <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.lg }}>
                <Button title="Responder" icon="mail" fullWidth={false} style={{ flex: 1 }} onPress={() => openUrl(`mailto:${message.email}`)} />
                {message.phone ? (
                  <Button title="Llamar" icon="phone" variant="secondary" fullWidth={false} style={{ flex: 1 }} onPress={() => openUrl(`tel:${message.phone}`)} />
                ) : null}
              </View>
              <Button title="Cerrar" variant="ghost" onPress={onClose} style={{ marginTop: theme.spacing.sm }} />
            </>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
